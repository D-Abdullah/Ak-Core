/**
 * Puts the shared parts into a Nest application. `PlatformModule` gives the database, tenant and health;
 * `JobsModule` adds the job runner, for the worker only.
 */
import { Module } from '@nestjs/common';
import type { DynamicModule, OnApplicationShutdown } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthChecks, HealthController } from './health.js';
import { SingleTenantResolver, TenantResolver } from './http.js';
import { JobRegistry, JobRunner, JobSettings } from './jobs.js';
import { buildRegistry, RuntimeSettings } from './runtime-settings.js';
import type { SettingDefinition } from './runtime-settings.js';

/** The shared parts of an API or a worker. */
@Module({})
export class PlatformModule implements OnApplicationShutdown {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Takes an open connection and closes it when the application stops. `registry` holds the switches and
   * numbers of the modules in use.
   */
  static forRoot(dataSource: DataSource, registry: ReadonlyMap<string, SettingDefinition> = buildRegistry()): DynamicModule {
    return {
      module: PlatformModule,
      global: true,
      controllers: [HealthController],
      providers: [
        { provide: DataSource, useValue: dataSource },
        { provide: RuntimeSettings, useValue: new RuntimeSettings(dataSource, registry) },
        { provide: TenantResolver, useClass: SingleTenantResolver },
        { provide: HealthChecks, useValue: new HealthChecks({ database: () => dataSource.query('SELECT 1') }) },
      ],
      exports: [DataSource, TenantResolver, RuntimeSettings],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.dataSource.isInitialized) await this.dataSource.destroy();
  }
}

/** The job runner and its registry. */
@Module({})
export class JobsModule {
  static forRoot(settings: JobSettings): DynamicModule {
    return {
      module: JobsModule,
      global: true,
      providers: [{ provide: JobSettings, useValue: settings }, JobRegistry, JobRunner],
      exports: [JobRegistry, JobRunner],
    };
  }
}
