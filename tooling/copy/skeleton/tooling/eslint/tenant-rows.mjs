// Refuses the direct ways to the database in module code, so that a query cannot forget the tenant. It works
// from two sides: only a short list of names may come from TypeORM, and the connection types on that list may
// not read or write rows. It looks at the type of an object, not at its name.
// Its limits: it does not see through `any` or a type that only looks like a connection, such as
// Pick<DataSource, 'query'>; it does not check SQL; and it does not follow a call into a file that it does not
// check (tests, sample rows, other libraries).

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

const FIX =
  '\nHow to fix: use tenantRows(manager, Entity) of @app/platform, which adds the tenant to every query. What it cannot do yet belongs there, not in the module.';

const rule = {
  meta: {
    type: 'problem',
    messages: {
      direct: `\`{{member}}\` of {{type}} reaches rows of every tenant.${FIX}`,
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
      const names = guardedNames(services.getTypeAtLocation(object), checker);
      const type = names.find((name) => !GUARDED[name].includes(member));
      if (!type || inMigration(node, sourceCode)) return;
      context.report({ node, messageId: 'direct', data: { member: member ?? 'a computed name', type } });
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
