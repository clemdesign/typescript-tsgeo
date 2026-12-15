import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {NotMatchingEllipsoidError} from 'tsgeo';

describe('NotMatchingEllipsoidError', () => {
  it('is an Error named NotMatchingEllipsoidError', () => {
    const error = new NotMatchingEllipsoidError();
    assert.ok(error instanceof Error);
    assert.ok(error instanceof NotMatchingEllipsoidError);
    assert.equal(error.name, 'NotMatchingEllipsoidError');
  });

  it('has a default message', () => {
    assert.equal(new NotMatchingEllipsoidError().message, 'The ellipsoids of both points do not match');
  });

  it('accepts a custom message', () => {
    assert.equal(new NotMatchingEllipsoidError('custom').message, 'custom');
  });

  it('has a stack trace', () => {
    assert.match(new NotMatchingEllipsoidError().stack ?? '', /NotMatchingEllipsoidError/);
  });
});
