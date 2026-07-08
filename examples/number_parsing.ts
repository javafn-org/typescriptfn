import { Result, ResultBatch, SimpleError } from '../src/index.js';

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
 ["42", "forty-two", "3.14"]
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
};

runExample();
