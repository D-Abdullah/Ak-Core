/**
 * Starts the HTTP API. It does not change the database schema: `migrate.ts` does that first.
 */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { z } from 'zod';
import { commonSettings, configureHttp, configureLog, FrameworkLog, log, openForApplication, readSettings } from '@app/platform';
import { ApiModule } from './api.module.js';
import { appDataSource } from './database.js';

const settings = readSettings(commonSettings.extend({ PORT: z.coerce.number().int().default(3000) }));
configureLog('api', settings.LOG_LEVEL);

const dataSource = await openForApplication(appDataSource(settings.DATABASE_URL));
const app = await NestFactory.create(ApiModule.forRoot(dataSource), {
  // The platform reads the body itself, inside the request context.
  bodyParser: false,
  logger: new FrameworkLog(),
  abortOnError: false,
});
configureHttp(app);
await app.listen(settings.PORT, '0.0.0.0');
log.info({ port: settings.PORT }, 'api.started');
