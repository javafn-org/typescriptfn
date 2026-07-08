export interface AnyError {
  readonly message: string;
  readonly cause?: any;
}

export class SimpleError implements AnyError {
  constructor(public readonly message: string, public readonly cause?: any) {}
}

export class ArrayError implements AnyError {
  public readonly message: string
  constructor(public readonly errors: readonly AnyError[], public readonly cause?: any) {
    this.message = errors.map(err => err.message).join('; ');
  }
}

export type Ok<T> = { readonly type: 'ok'; readonly value: T };
export type Err = { readonly type: 'err'; readonly error: AnyError };
export type ResultValue<T> = Ok<T> | Err;
