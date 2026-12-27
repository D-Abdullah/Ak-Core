/**
 * The switches and numbers of the stock sample. The owner changes them without a release.
 */
import { integerSetting, switchSetting } from '@app/platform';

/** Whether new payments may be started. */
export const paymentsOn = switchSetting({
  key: 'stock.payments',
  default: true,
  canBeOff: true,
  // Without knowing whether payments were switched off, no new money is taken.
  whenUnreadable: false,
  stops: 'starting a payment; holds still work and end on time, and messages about payments already sent are handled',
});

/** Whether the answer about an item says how many are left. */
export const showRemaining = switchSetting({
  key: 'stock.show_remaining',
  default: true,
  canBeOff: true,
  whenUnreadable: false,
  stops: 'the number of items left in the answer about an item',
});

/** Listed so that the owner sees it: nothing reads it, because no path handles an unsigned message. */
export const messageSignature = switchSetting({
  key: 'stock.message_signature',
  default: true,
  canBeOff: false,
  whenUnreadable: true,
  stops: 'nothing: a provider message without a valid signature is always refused',
});

/** How long a hold lasts. */
export const holdSeconds = integerSetting({
  key: 'stock.hold_seconds',
  default: 600,
  min: 30,
  max: 3600,
  whenUnreadable: 600,
  what: 'how long a buyer may hold an item before it is free again',
});

/** How long to wait for the provider before the payment counts as `unknown`. */
export const paymentTimeoutMs = integerSetting({
  key: 'stock.payment_timeout_ms',
  default: 5000,
  min: 100,
  max: 20000,
  whenUnreadable: 5000,
  what: 'how long the payment provider may take to answer',
});

/** The settings of this sample, for the registry of the installation. */
export const stockSettings = [paymentsOn, showRemaining, messageSignature, holdSeconds, paymentTimeoutMs];
