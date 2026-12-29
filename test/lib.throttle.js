'use strict';

const http = require('http');
const assert = require('chai').assert;
const store = require('../index');
const common = require('../lib/common');

describe('Throttle option', () => {
  describe('is passed to every request', () => {
    const originalRequest = common.request;
    // enough for privacy and versionHistory to go on to their second request
    const body = 'token%22%3A%22abc%22%7D';
    let limits;

    beforeEach(() => {
      limits = [];
      common.request = (url, headers, requestOptions, limit) => {
        limits.push(limit);
        return Promise.resolve(body);
      };
    });

    afterEach(() => {
      common.request = originalRequest;
    });

    const expectedRequests = {
      list: 1,
      privacy: 2,
      ratings: 1,
      reviews: 1,
      search: 1,
      similar: 1,
      suggest: 1,
      versionHistory: 2
    };

    Object.keys(expectedRequests).forEach((method) => {
      it(`by ${method}`, () => {
        const check = () => assert.deepEqual(limits, Array(expectedRequests[method]).fill(5));
        // the stubbed body can't be parsed by most methods, only the requests matter here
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
