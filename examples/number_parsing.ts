import { Result, ResultBatch, SimpleError } from '../src/index.js';
import { ArrayError } from '../src/types.js';

/**
 * This file serves as a compiled example of how to use the Result type.
 * It demonstrates numeric parsing and fluent chaining.
 */

const parseNumber = (input: string): Result<number> => {
  return Result.ok(input)
    .failIf(
      (val) => isNaN(Number(val)), 
      (val) => `Unable to parse '${val}' as a number`
    )
    .map((val) => Number(val));
};

const runExample = () => {
  const thisIsVoid = ["42", "forty-two", "3.14"]
    .map(input => parseNumber(input))
    .map(result => result.map(num => num * 2))
    .reduce(ResultBatch.add<number>, ResultBatch.empty())
    .reduce(
      (errorBatch, okBatch) => {
        if (errorBatch.length !== 0) {
        console.log("Errors encountered:");
        errorBatch.forEach(err => console.error(err.message));
        }
        if (okBatch.length !== 0) {
          console.log("Successfully processed numbers:");
          okBatch.forEach(num => console.log(num));
        }
      }
    );
  const result = ["42", "forty-two", "3.14"]
    .map(input => parseNumber(input))
    .map(result => result.map(num => num * 2))
    .reduce(ResultBatch.add<number>, ResultBatch.empty())
    .fold();
  if (result.inner.type === 'ok') {
    console.log("Successfully processed numbers:");
    result.inner.value.forEach(num => console.log(num));
  } else {
    console.log("Errors encountered:");
    if (result.inner.error instanceof ArrayError) {
      result.inner.error.errors.forEach(err => console.error(err.message));
    } else {
      console.error(result.inner.error.message);
    }
  }
};

runExample();
