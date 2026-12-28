/**
 * Public entry of the platform library: the parts that every backend module and app uses. A module imports
 * from here only, never from a file inside this folder.
 */
import 'reflect-metadata';

export { commonSettings, readSettings } from './settings.js';
export {
  buildRegistry,
  integerSetting,
  RuntimeSettings,
  SettingRefused,
  settingsDatabase,
  switchSetting,
  type IntegerDefinition,
  type SettingDefinition,
  type SwitchDefinition,
} from './runtime-settings.js';
export { Refused } from './refused.js';
export { currentContext, inSingleTenant, peekContext, runInContext, type WorkContext } from './context.js';
export { configureLog, describeError, log, LOG_FIELDS } from './log.js';
export { localErrorTarget, useErrorTarget, type ErrorReport, type ErrorTarget } from './error-reports.js';
export { timed, type StepEvent } from './spans.js';
export { configureHttp, FrameworkLog, TenantResolver } from './http.js';
export { CLIENT_LOG_LIMITS, clientLogs, type ClientLogLimits } from './client-logs.js';
export { openForApplication, readApplicationRole, rightsOf, setUpApplicationRole, type ApplicationRole, type HeldRight } from './app-role.js';
export {
  createDataSource,
  createMigrationSource,
  ended,
  inTenant,
  secondsFromNow,
  stillRunning,
  tenantRows,
  violatedConstraint,
  type DatabaseParts,
  type Right,
  type RowRule,
  type TenantOwned,
} from './database.js';
export { addToOutbox, outboxDatabase, OutboxEvent, relayOutbox } from './outbox.js';
export { JobRegistry, JobRunner, RETRY, type JobHandler, type JobSettings, type Retry } from './jobs.js';
export { applicationUrl, emptyTestDatabase, openTestApplication, testApplicationRole } from './testing.js';
export { checkHealth, serveHealth, type Checks, type Health } from './health.js';
export { JobsModule, PlatformModule } from './platform.module.js';
