'use strict';

const common = require('./common');

const DATA_REGEXP = /<script type="application\/json" id="serialized-server-data">([\s\S]*?)<\/script>/;

// Resolves to the sections ("shelves") of the app's page in the App Store website,
// taken from the JSON data embedded in it.
function productPage (opts) {
  const url = `https://apps.apple.com/${opts.country || 'US'}/app/id${opts.id}`;
  return common.request(url, {}, opts.requestOptions, opts.throttle)
    .then((html) => {
      const match = DATA_REGEXP.exec(html);
      if (!match) {
        throw Error('App data not found in the App Store page');
      }
      return JSON.parse(match[1]).data[0].data.shelfMapping;
    });
}

// Returns the shelves of the page that opens from the shelf's "See All" link.
function seeAllShelves (shelf) {
  return shelf && shelf.seeAllAction ? shelf.seeAllAction.pageData.shelves : [];
}

module.exports = { productPage, seeAllShelves };
