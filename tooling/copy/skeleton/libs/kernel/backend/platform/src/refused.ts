/**
 * A rule said no. The answer carries the code and its status, so that the caller can tell "sold out" from a
 * wrong request. It holds no text for people: the title of the code does.
 */
import { HttpException } from '@nestjs/common';
import type { ErrorCode } from '@app/contracts-platform';

/** Thrown by a rule; the HTTP layer turns it into the error answer. */
export class Refused extends HttpException {
  constructor(
    readonly code: ErrorCode,
    status = 409,
  ) {
    super(code, status);
  }
}
