import { SimpleError } from './types.js';
import type { ResultValue } from './types.js';
import type { AnyError } from './types.js';
export { ResultBatch } from './ResultBatch.js';

/**
 * The Result class provides a fluent API for handling operations that may fail.
 * It wraps an underlying ResultValue union to provide combinators like map and flatMap.
 */
export class Result<T> {
  constructor(public readonly inner: ResultValue<T>) {}

  static ok<T>(value: T): Result<T> {
    return new Result({ type: 'ok', value });
  }

  static err(error: AnyError | string): Result<any> {
    const anyErr = typeof error === 'string' ? new SimpleError(error) : error;
    return new Result({ type: 'err', error: anyErr });
  }

  static tryTo(fn: () => void): Result<void> {
    try {
      fn()
      return Result.ok(undefined);
    } catch (error) {
      return Result.err(error instanceof Error ? error : new SimpleError(String(error)));
    }
  }

  static tryGet<T>(fn: () => T): Result<T> {
    try {
      return Result.ok(fn());
    } catch (error) {
      return Result.err(error instanceof Error ? error : new SimpleError(String(error)));
    }
  }

  map<U>(fn: (value: T) => U): Result<U> {
    if (this.inner.type === 'ok') {
      return Result.ok(fn(this.inner.value));
    }
    return new Result({ type: 'err', error: this.inner.error });
  }

  flatMap<U>(fn: (value: T) => Result<U>): Result<U> {
    if (this.inner.type === 'ok') {
      return fn(this.inner.value);
    }
    return new Result({ type: 'err', error: this.inner.error });
  }

  mapErr(fn: (error: AnyError) => AnyError): Result<T> {
    if (this.inner.type === 'err') {
      return new Result({ type: 'err', error: fn(this.inner.error) });
    }
    return this;
  }

  ifOk(fn: (value: T) => void): Result<T> {
    if (this.inner.type === 'ok') {
      fn(this.inner.value);
    }
    return this;
  }

  ifErr(fn: (error: AnyError) => void): Result<T> {
    if (this.inner.type === 'err') {
      fn(this.inner.error);
    }
    return this;
  }

  recoverIf(predicate: (error: AnyError) => boolean, recovery: (error: AnyError) => T): Result<T> {
    if (this.inner.type === 'err' && predicate(this.inner.error)) {
      return Result.ok(recovery(this.inner.error));
    }
    return this;
  }

  failIf(predicate: (value: T) => boolean, failure: (value: T) => AnyError | string): Result<T> {
    if (this.inner.type === 'ok' && predicate(this.inner.value)) {
      return Result.err(failure(this.inner.value));
    }
    return this;
  }

  reduce<U>(onErr: (error: AnyError) => U, onOk: (value: T) => U): U {
    return this.inner.type === 'ok' ? onOk(this.inner.value) : onErr(this.inner.error);
  }
}

export type { Ok, Err, ResultValue } from './types.js';
export { SimpleError } from './types.js';


