'use strict';

const http = require('http');
const assert = require('chai').assert;
const store = require('../index');
const common = require('../lib/common');

describe('Throttle option', () => {
  describe('is passed to every request', () => {
    const originalRequest = common.request;
    let limits;

    beforeEach(() => {
      limits = [];
      common.request = (url, headers, requestOptions, limit) => {
        limits.push(limit);
        return Promise.resolve('');
      };
    });

    afterEach(() => {
      common.request = originalRequest;
    });

    ['list', 'privacy', 'ratings', 'reviews', 'search', 'similar', 'suggest', 'versionHistory'].forEach((method) => {
      it(`by ${method}`, () => {
        const check = () => assert.deepEqual(limits, [5]);
        // the empty body can't be parsed, only the request matters here
        return store[method]({ id: '553834731', term: 'panda', throttle: 5 }).then(check, check);
      });
    });
  });

  describe('spaces out requests', () => {
    const times = [];
    let server;

    before((done) => {
      server = http.createServer((req, res) => {
        times.push(Date.now());
        res.end('{"feed":{}}');
      }).listen(0, '127.0.0.1', done);
    });

    after((done) => {
      server.close(done);
    });

    it('should support less than one request per second', () => {
      const opts = {
        id: '553834731',
        throttle: 0.8,
        requestOptions: { url: `http://127.0.0.1:${server.address().port}` }
      };
      return Promise.all([store.reviews(opts), store.reviews(opts)])
        .then(() => {
          assert.equal(times.length, 2);
          assert.isAtLeast(times[1] - times[0], 1200);
        });
    });
  });
});
