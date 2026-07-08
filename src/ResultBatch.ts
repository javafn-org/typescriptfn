import { Result } from './index.js';
import type { AnyError } from './types.js';

/**
 * A collection of multiple results, capturing both successful and failures.
 */
export class ResultBatch<T> {
  constructor(
    public readonly oks: readonly T[],
    public readonly errors: readonly AnyError[]
  ) {}

  /**
   * Construct a ResultBatch from the supplied results as varargs.
   */
  static of<T>(...results: Result<T>[]): ResultBatch<T> {
    return ResultBatch.from(results);
  }

  /**
   * Construct a ResultBatch from an array of results.
   */
  static from<T>(results: Result<T>[]): ResultBatch<T> {
    const oks: T[] = [];
    const errors: AnyError[] = [];

    for (const res of results) {
      if (res.inner.type === 'ok') {
        oks.push(res.inner.value);
      } else {
        errors.push(res.inner.error);
      }
    }

    return new ResultBatch(oks, errors);
  }

  static add<T>(batch: ResultBatch<T>, result: Result<T>): ResultBatch<T> {
    const oks = [...batch.oks];
    const errors = [...batch.errors];

    if (result.inner.type === 'ok') {
      oks.push(result.inner.value);
    } else {
      errors.push(result.inner.error);
    }

    return new ResultBatch(oks, errors);
  }

  static empty<T>(): ResultBatch<T> {
    return new ResultBatch([], []);
  }

  static toBatch<T>() : [(a:ResultBatch<T>, next: Result<T>) => ResultBatch<T>, ResultBatch<T>] {
    return [ResultBatch.add, ResultBatch.empty()];
  }

  /**
   * Returns true if there are one or more errors.
   */
  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  /**
   * Returns true if there are one or more successful values.
   */
  hasOks(): boolean {
    return this.oks.length > 0;
  }

  /**
   * Returns true if the batch contains only errors.
   */
  isOnlyErrors(): boolean {
    return this.hasErrors() && !this.hasOks();
  }

  /**
   * Returns true if the batch contains only successes.
   */
  isOnlyOks(): boolean {
    return !this.hasErrors() && this.hasOks();
  }

  /**
   * Returns true if both errors and oks are present.
   */
  hasBoth(): boolean {
    return this.hasErrors() && this.hasOks();
  }

  /**
   * Map the success values to a new type.
   */
  mapOks<U>(fn: (value: T) => U): ResultBatch<U> {
    return new ResultBatch(this.oks.map(fn), this.errors);
  }

  /**
   * Map the error values to new errors.
   */
  mapErrs(fn: (error: AnyError) => AnyError): ResultBatch<T> {
    return new ResultBatch(this.oks, this.errors.map(fn));
  }

  /**
   * Turn the batch into a single Result. 
   * If errors are present, returns an error containing all aggregated messages.
   * Otherwise, returns the list of successful values.
   */
  fold(): Result<T[]> {
    if (this.hasErrors()) {
      const combinedMessage = this.errors.map(e => e.message).join('; ');
      return Result.err(combinedMessage);
    }
    return Result.ok([...this.oks]);
  }

  /**
   * Combine the errors and oks into a single value using the provided reducer.
   */
  reduce<U>(fn: (errors: readonly AnyError[], oks: readonly T[]) => U): U {
    return fn(this.errors, this.oks);
  }
}
