/**
 * How the module appears to the two processes: HTTP endpoints for the API, job handlers for the worker.
 * No rule lives here.
 */
import { Body, Controller, Get, Injectable, Module, Post } from '@nestjs/common';
import type { OnModuleInit } from '@nestjs/common';
import { PING_REQUESTED, createPingSchema, pingRequestedSchema } from '@app/contracts-ping';
import type { CreatePing, Ping, PingList } from '@app/contracts-ping';
import { JobRegistry } from '@app/platform';
import { PingService } from './ping.service.js';

@Controller('pings')
class PingController {
  constructor(private readonly pings: PingService) {}

  @Post()
  create(@Body({ schema: createPingSchema }) body: CreatePing): Promise<Ping> {
    return this.pings.create(body);
  }

  @Get()
  async list(): Promise<PingList> {
    return { items: await this.pings.list() };
  }
}

@Injectable()
class PingJobs implements OnModuleInit {
  constructor(
    private readonly registry: JobRegistry,
    private readonly pings: PingService,
  ) {}

  onModuleInit(): void {
    this.registry.register({
      topic: PING_REQUESTED,
      schema: pingRequestedSchema,
      run: ({ pingId }) => this.pings.complete(pingId),
      giveUp: ({ pingId }) => this.pings.fail(pingId),
    });
  }
}

/** Import in the API. */
@Module({ controllers: [PingController], providers: [PingService] })
export class PingApiModule {}

/** Import in the worker. */
@Module({ providers: [PingService, PingJobs] })
export class PingWorkerModule {}
