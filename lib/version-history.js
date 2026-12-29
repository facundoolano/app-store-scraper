'use strict';

const R = require('ramda');
const { productPage, seeAllShelves } = require('./product-page');

function cleanVersion (version) {
  const timestamp = new Date(version.secondarySubtitle).toISOString();
  return {
    versionDisplay: version.primarySubtitle,
    releaseNotes: version.text,
    releaseDate: timestamp.slice(0, 10),
    releaseTimestamp: timestamp.replace('.000Z', 'Z')
  };
}

function versionHistory (opts) {
  return new Promise((resolve) => {
    if (!opts.id) {
      throw Error('id is required');
    }
    resolve(productPage(opts));
  })
    .then((page) => R.chain(R.prop('items'), seeAllShelves(page.mostRecentVersion)))
    .then(R.map(cleanVersion));
}

module.exports = versionHistory;
