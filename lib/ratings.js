'use strict';

const cheerio = require('cheerio');
const common = require('./common');

function ratings (opts) {
  return new Promise(function (resolve) {
    if (!opts.id) {
      throw Error('id is required');
    }

    const country = opts.country || 'us';
    const storeFront = common.storeId(opts.country);
    const idValue = opts.id;
    const url = `https://itunes.apple.com/${country}/customer-reviews/id${idValue}?displayable-kind=11`;

    resolve(common.request(url, {
      'X-Apple-Store-Front': `${storeFront},12`
    }, opts.requestOptions, opts.throttle));
  })
    .then((html) => {
      if (html.length === 0) {
        throw Error('App not found (404)');
      }

      return parseRatings(html);
    });
}

module.exports = ratings;

function parseRatings (html) {
  const $ = cheerio.load(html);

  // the thousands separator depends on the country, e.g. 4,078,094 or 273.939 or 432 666
  const ratingsMatch = $('.rating-count').text().match(/\d+(\W\d+)*/);
  const ratings = Array.isArray(ratingsMatch) ? parseInt(ratingsMatch[0].replace(/\D/g, '')) : 0;

  const ratingsByStar = $('.vote .total').map((i, el) => parseInt($(el).text())).get();

  const histogram = ratingsByStar.reduce((acc, ratingsForStar, index) => {
    return Object.assign(acc, { [5 - index]: ratingsForStar });
  }, {});

  return { ratings, histogram };
}
