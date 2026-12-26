/**
 * Wires the modules that the API serves. No business rule lives in this app.
 */
import { Module } from '@nestjs/common';
import type { DynamicModule } from '@nestjs/common';
import type { DataSource } from 'typeorm';
import { PingApiModule, StockApiModule } from '@app/ping';
import { PlatformModule } from '@app/platform';
import { REGISTRY } from './settings-registry.js';

/** The HTTP side of the installation: the platform and the API of each module in use. */
@Module({})
export class ApiModule {
  static forRoot(dataSource: DataSource): DynamicModule {
    return { module: ApiModule, imports: [PlatformModule.forRoot(dataSource, REGISTRY), PingApiModule, StockApiModule] };
  }
}
