/**
 * How the stock sample appears to the API, and which adapter serves as the payment provider: the fake one,
 * until a real adapter exists. No rule lives here. There is no address for provider messages yet: it needs
 * the signature check of a real provider and belongs to its adapter's work.
 */
import { Body, Controller, Get, Headers, Module, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { createHoldSchema, createItemSchema, idempotencyKeySchema } from '@app/contracts-ping';
import type { CreateItem, Hold, Payment, StockItem } from '@app/contracts-ping';
import { Refused } from '@app/platform';
import { FakePaymentProvider } from './adapters/fake-payment-provider.js';
import { PaymentProvider } from './payment-provider.js';
import { PaymentService } from './payment.service.js';
import { StockService } from './stock.service.js';

function keyFrom(header: unknown): string {
  const key = idempotencyKeySchema.safeParse(header);
  if (!key.success) throw new Refused('REQUEST_INVALID', 400);
  return key.data;
}

@Controller('stock')
class StockController {
  constructor(
    private readonly stock: StockService,
    private readonly payments: PaymentService,
  ) {}

  @Post('items')
  createItem(@Body({ schema: createItemSchema }) body: CreateItem): Promise<StockItem> {
    return this.stock.createItem(body);
  }

  @Get('items/:id')
  item(@Param('id', ParseUUIDPipe) id: string): Promise<StockItem> {
    return this.stock.item(id);
  }

  @Post('holds')
  hold(@Body({ schema: createHoldSchema }) body: { itemId: string }, @Headers('idempotency-key') key: unknown): Promise<Hold> {
    return this.stock.hold(body.itemId, keyFrom(key));
  }

  @Post('holds/:id/payment')
  pay(@Param('id', ParseUUIDPipe) id: string, @Headers('idempotency-key') key: unknown): Promise<Payment> {
    return this.payments.start(id, keyFrom(key));
  }
}

/** Import in the API. It needs `RuntimeSettings` with `stockSettings` in its registry. */
@Module({ controllers: [StockController], providers: [StockService, PaymentService, { provide: PaymentProvider, useClass: FakePaymentProvider }] })
export class StockApiModule {}
