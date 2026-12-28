// Refuses the direct ways to the database in module code, so that a query cannot forget the tenant. It works
// from two sides: only a short list of names may come from TypeORM, and the connection types on that list may
// not read or write rows. It looks at the type of an object, not at its name, and also finds a part of a
// connection, such as Pick<DataSource, 'query'>, and a type of the module that a connection would fit.
// Its limits: it does not see through `any` or a lone function such as DataSource['query']; it does not check
// SQL; and it does not follow a call into a file that it does not check (tests, sample rows, other libraries).
// Behind it stand the row rules of the database (libs/kernel/backend/platform/src/app-role.ts).
import ts from 'typescript';

/** What module code may import from TypeORM: table definitions, conditions, migrations and the connection. */
const IMPORTS = new Set([
  ...['Entity', 'Column', 'PrimaryColumn', 'PrimaryGeneratedColumn', 'VersionColumn', 'ValueTransformer'],
  ...['CreateDateColumn', 'UpdateDateColumn', 'DeleteDateColumn', 'Index', 'Unique', 'Check'],
  ...['OneToOne', 'OneToMany', 'ManyToOne', 'ManyToMany', 'JoinColumn', 'JoinTable', 'Relation'],
  ...['In', 'IsNull', 'Not', 'Between', 'Like', 'ILike'],
  ...['LessThan', 'LessThanOrEqual', 'MoreThan', 'MoreThanOrEqual'],
  ...['FindOptionsWhere', 'FindOptionsOrder', 'QueryFailedError'],
  ...['MigrationInterface', 'QueryRunner', 'Table', 'TableColumn', 'TableIndex', 'TableForeignKey'],
  ...['DataSource', 'EntityManager'],
]);

/** Types of TypeORM that read or write rows, and what may still be used of each. */
const GUARDED = {
  DataSource: ['manager', 'transaction'],
  EntityManager: ['transaction'],
  Repository: [],
  BaseEntity: [],
  QueryRunner: [],
  QueryBuilder: [],
};

/** A type of the module may have these and still not be a connection: they end or open one, and reach no row. */
const HARMLESS = new Set(['close', 'connect', 'destroy', 'initialize', 'release']);

/** Files that the rule does not check, because they write for several tenants on purpose. */
const UNCHECKED = /\.(sample|testkit|test)(\.[jt]s)?$/;

/** Migrations change the schema and fill it for every tenant at once. */
const inMigration = (node, sourceCode) =>
  sourceCode
    .getAncestors(node)
    .some((a) => a.type === 'ClassDeclaration' && a.implements?.some((i) => i.expression.name === 'MigrationInterface'));

/** The guarded types behind a type: through unions, generics, base classes and the class itself (statics). */
function guardedNames(type, checker, seen = new Set()) {
  if (!type || seen.has(type)) return [];
  seen.add(type);
  const symbol = type.getSymbol();
  const name = symbol?.getName();
  if (name && Object.hasOwn(GUARDED, name)) return [name];
  const behind = [
    ...(type.types ?? []),
    type.isTypeParameter() ? checker.getBaseConstraintOfType(type) : undefined,
    ...((type.target ?? type).getBaseTypes?.() ?? []),
    symbol?.valueDeclaration ? checker.getDeclaredTypeOfSymbol(symbol) : undefined,
  ];
  return behind.flatMap((next) => guardedNames(next, checker, seen));
}

/** The real connection types of the TypeORM that the program uses, to compare a look-alike with. */
const realTypes = new WeakMap();
function connections(program, checker) {
  if (!realTypes.has(program)) {
    const entry = program.getSourceFiles().find((file) => /\/typeorm\/index\.d\.ts$/.test(file.fileName));
    const exported = entry ? checker.getExportsOfModule(checker.getSymbolAtLocation(entry)) : [];
    const real = (name) => {
      const symbol = exported.find((one) => one.name === name);
      return symbol && checker.getDeclaredTypeOfSymbol(symbol.flags & ALIAS ? checker.getAliasedSymbol(symbol) : symbol);
    };
    const found = ['DataSource', 'EntityManager', 'QueryRunner'].map((name) => [name, real(name)]);
    // A repository of any entity: EntityManager keeps them in a Map<…, Repository<any>>.
    const kept = found[1][1]?.getProperty('repositories');
    found.push(['Repository', kept && checker.getTypeArguments(checker.getTypeOfSymbol(kept))[1]]);
    // Without them the rule would let every look-alike pass and say nothing.
    const missing = entry && found.find(([, type]) => !type);
    if (missing) throw new Error(`tenant-rows.mjs does not find ${missing[0]} in the types of TypeORM: adapt connections() to this version`);
    realTypes.set(program, entry ? found : []);
  }
  return realTypes.get(program);
}

/** The single types that a value can have: each member of a union, and what a type parameter is bound to. */
function singleTypes(type, checker) {
  if (type?.isTypeParameter()) return singleTypes(checker.getBaseConstraintOfType(type), checker);
  return type?.isUnion() ? type.types.flatMap((one) => singleTypes(one, checker)) : type ? [type] : [];
}

/**
 * The connection behind a type that is not one by name. `member` is what is used of it, or undefined for a
 * computed name, which can be any of its members.
 */
function lookAlike(type, member, program, checker) {
  for (const one of singleTypes(type, checker)) {
    if (one.flags & ANYTHING) continue;
    const members = member === undefined ? checker.getPropertiesOfType(one) : [checker.getPropertyOfType(one, member)].filter(Boolean);
    for (const property of members) {
      const places = property.getDeclarations() ?? [];
      // Taken out of a connection: Pick, Omit, Partial and the like keep the place where a member is declared.
      const owners = places.flatMap((place) => (place.parent?.name ? guardedNames(checker.getTypeAtLocation(place.parent), checker) : []));
      const owner = owners.find((name) => !GUARDED[name].includes(property.name));
      if (owner) return owner;
      // Written by hand: a method of a type that a real connection fits into.
      if (HARMLESS.has(property.name) || places.some((place) => program.isSourceFileDefaultLibrary(place.getSourceFile()))) continue;
      if (checker.getNonNullableType(checker.getTypeOfSymbol(property)).getCallSignatures().length === 0) continue;
      const real = connections(program, checker).find(([name, type]) => !GUARDED[name].includes(property.name) && checker.isTypeAssignableTo(type, one));
      if (real) return real[0];
    }
  }
  return undefined;
}

const FIX =
  '\nHow to fix: use tenantRows(manager, Entity) of @app/platform, which adds the tenant to every query. What it cannot do yet belongs there, not in the module.';

const ALIAS = ts.SymbolFlags.Alias;
const ANYTHING = ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.Never;

const rule = {
  meta: {
    type: 'problem',
    messages: {
      direct: `\`{{member}}\` of {{type}} reaches rows of every tenant.${FIX}`,
      fits: `{{type}} fits this type, so \`{{member}}\` may reach rows of every tenant.${FIX} If it is something else, such as a store for files, give the method a name that TypeORM does not have, or give the type one more member that it needs.`,
      imported: `\`{{name}}\` of TypeORM is not on the list for module code, because most of TypeORM can reach rows of every tenant.${FIX} A name that cannot read or write rows can be added to IMPORTS in tooling/eslint/tenant-rows.mjs.`,
      unchecked: `\`{{name}}\` may write for every tenant, so module code does not use it.${FIX}`,
    },
    schema: [],
  },
  create(context) {
    const { sourceCode } = context;
    const services = sourceCode.parserServices;
    const checker = services.program.getTypeChecker();
    const isEntry = context.filename.endsWith('/src/index.ts');

    const checkUse = (node, object, member) => {
      const used = services.getTypeAtLocation(object);
      const names = guardedNames(used, checker);
      const known = names.length > 0;
      const type = known ? names.find((name) => !GUARDED[name].includes(member)) : lookAlike(used, member, services.program, checker);
      if (!type || inMigration(node, sourceCode)) return;
      context.report({ node, messageId: known ? 'direct' : 'fits', data: { member: member ?? 'a computed name', type } });
    };
    const checkSource = (node, source, names) => {
      if (typeof source !== 'string') return;
      if (UNCHECKED.test(source) && !(isEntry && node.type === 'ExportNamedDeclaration')) {
        context.report({ node, messageId: 'unchecked', data: { name: source } });
      }
      if (!/^(typeorm|@nestjs\/typeorm)(\/|$)/.test(source)) return;
      const name = names.find((n) => !IMPORTS.has(n));
      if (name) context.report({ node, messageId: 'imported', data: { name } });
    };

    return {
      MemberExpression(node) {
        checkUse(node, node.object, node.computed ? node.property.value : node.property.name);
      },
      // const { find } = repository
      ObjectPattern(node) {
        const from = node.parent.type === 'VariableDeclarator' && node.parent.init ? node.parent.init : node;
        for (const p of node.properties) {
          checkUse(p, from, p.type === 'Property' && !p.computed ? (p.key.name ?? p.key.value) : undefined);
        }
      },
      ImportDeclaration(node) {
        checkSource(node, node.source.value, node.specifiers.map((s) => s.imported?.name ?? 'everything'));
      },
      ImportExpression: (node) => checkSource(node, node.source.value, ['everything']),
      TSImportType: (node) => checkSource(node, node.source?.value ?? node.argument?.literal?.value, ['import()']),
      TSExternalModuleReference: (node) => checkSource(node, node.expression.value, ['everything']),
      ExportAllDeclaration: (node) => checkSource(node, node.source.value, ['everything']),
      ExportNamedDeclaration: (node) => checkSource(node, node.source?.value, ['a re-export']),
    };
  },
};

export default { rules: { 'rows-only': rule } };
