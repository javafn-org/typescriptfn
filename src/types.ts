export interface AnyError {
  readonly message: string;
  readonly cause?: any;
}

export class SimpleError implements AnyError {
  constructor(public readonly message: string, public readonly cause?: any) {}
}

export type Ok<T> = { readonly type: 'ok'; readonly value: T };
export type Err = { readonly type: 'err'; readonly error: AnyError };
export type ResultValue<T> = Ok<T> | Err;
