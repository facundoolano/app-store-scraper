'use strict';

const assert = require('chai').assert;
const store = require('../index');
const common = require('../lib/common');

const id = '553834731';

describe('Ratings method', () => {
  it('should fetch valid ratings data by id', () => {
    return store.ratings({id})
      .then((ratings) => {
        assert.isObject(ratings);
        assert.isNumber(ratings.ratings);
        assert.isObject(ratings.histogram);
        assert.isNumber(ratings.histogram['1']);
        assert.isNumber(ratings.histogram['2']);
        assert.isNumber(ratings.histogram['3']);
        assert.isNumber(ratings.histogram['4']);
        assert.isNumber(ratings.histogram['5']);
      });
  });

  it('should fetch valid ratings data by id and country', () => {
    let ratingsForUs, ratingsForFr;
    return store.ratings({id})
      .then((ratings) => {
        ratingsForUs = ratings;
      })
      .then(() => store.ratings({id, country: 'fr'}))
      .then((ratings) => {
        ratingsForFr = ratings;
      })
      .then(() => {
        assert.notDeepEqual(ratingsForUs, ratingsForFr);
      });
  });

  describe('total of ratings', () => {
    const originalRequest = common.request;

    afterEach(() => {
      common.request = originalRequest;
    });

    const totals = {
      '652 Ratings': 652,
      '11,117 Ratings': 11117,
      '4,078,094 Ratings': 4078094,
      '273.939 Bewertungen': 273939,
      '432 666 notes': 432666,
      '432\u00a0666 notes': 432666,
      '432\u202f666 notes': 432666,
      '': 0
    };

    Object.keys(totals).forEach((text) => {
      it(`should be ${totals[text]} for "${text}"`, () => {
        common.request = () => Promise.resolve(`<span class="rating-count">${text}</span>`);
        return store.ratings({id})
          .then((ratings) => assert.equal(ratings.ratings, totals[text]));
      });
    });

    it('should be 0 if the page has none', () => {
      common.request = () => Promise.resolve('<div></div>');
      return store.ratings({id})
        .then((ratings) => assert.equal(ratings.ratings, 0));
    });
  });
});
