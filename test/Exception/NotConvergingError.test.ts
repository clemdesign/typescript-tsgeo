import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {NotConvergingError} from 'tsgeo';

describe('NotConvergingError', () => {
  it('is an Error named NotConvergingError', () => {
    const error = new NotConvergingError();
    assert.ok(error instanceof Error);
    assert.ok(error instanceof NotConvergingError);
    assert.equal(error.name, 'NotConvergingError');
  });

  it('has a default message', () => {
    assert.equal(new NotConvergingError().message, 'The calculation did not converge');
  });

  it('accepts a custom message', () => {
    assert.equal(new NotConvergingError('custom').message, 'custom');
  });

  it('has a stack trace', () => {
    assert.match(new NotConvergingError().stack ?? '', /NotConvergingError/);
  });
});
