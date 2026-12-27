/**
 * Reads the settings of a process from its environment and checks them before anything starts.
 * It does not read files: compose or the shell puts the values in the environment.
 */
import { z } from 'zod';

/** Settings that the API and the worker both need. An app adds its own with `.extend`. */
export const commonSettings = z.object({
  /** PostgreSQL connection address. It may hold a password, so it is never logged. PGUSER and PGPASSWORD work too. */
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  /** Lowest level that is written. */
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

/** Stops the process when a setting is missing or wrong. The message names the settings, never their values. */
export function readSettings<Shape extends z.ZodRawShape>(
  schema: z.ZodObject<Shape>,
  env: NodeJS.ProcessEnv = process.env,
): z.output<z.ZodObject<Shape>> {
  const result = schema.safeParse(env);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))].join(', ');
    throw new Error(`Missing or wrong settings: ${names}. See the settings in apps/README.md.`);
  }
  return result.data;
}
