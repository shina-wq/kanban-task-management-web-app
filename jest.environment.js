const { TestEnvironment } = require('jest-environment-jsdom');

/**
 * jsdom, plus `structuredClone`: browsers and Node have it, but jsdom doesn't,
 * and the boards reducer uses it.
 */
module.exports = class extends TestEnvironment {
  constructor(...args) {
    super(...args);
    this.global.structuredClone = structuredClone;
  }
};
