/**
 * Wires the modules whose jobs the worker runs. No business rule lives in this app.
 */
import { Module } from '@nestjs/common';
import type { DynamicModule } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { PingWorkerModule } from '@app/ping';
import { JobsModule, PlatformModule } from '@app/platform';
import type { JobSettings } from '@app/platform';
import { REGISTRY } from './settings-registry.js';

/** The job side of the installation: the platform, the queue and the jobs of each module in use. */
@Module({})
export class WorkerModule {
  static forRoot(dataSource: DataSource, jobs: JobSettings): DynamicModule {
    return { module: WorkerModule, imports: [PlatformModule.forRoot(dataSource, REGISTRY), JobsModule.forRoot(jobs), PingWorkerModule] };
  }
}
