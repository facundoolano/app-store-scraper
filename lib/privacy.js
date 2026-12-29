'use strict';

const R = require('ramda');
const { productPage, seeAllShelves } = require('./product-page');

function cleanCategory (category) {
  return {
    dataCategory: category.title,
    identifier: category.identifier,
    dataTypes: category.dataTypes
  };
}

function cleanPurpose (purpose) {
  return {
    purpose: purpose.title,
    identifier: purpose.identifier,
    dataCategories: purpose.categories.map(cleanCategory)
  };
}

function cleanPrivacyType (type) {
  return {
    privacyType: type.title,
    identifier: type.identifier,
    description: type.detail,
    dataCategories: type.categories.map(cleanCategory),
    purposes: type.purposes.map(cleanPurpose)
  };
}

function findManageChoicesUrl (headers) {
  const links = R.chain((header) => R.values(header.bodyText.linkedSubstrings), headers);
  // the link text is localized, so it can only be recognized by its metrics
  const link = links.find((link) =>
    link.actionMetrics.data.some((metric) => metric.fields.targetId === 'managePrivacyChoices'));
  return link ? link.url : null;
}

function privacy (opts) {
  return new Promise((resolve) => {
    if (!opts.id) {
      throw Error('id is required');
    }
    resolve(productPage(opts));
  })
    .then((page) => {
      const shelves = seeAllShelves(page.privacyHeader);
      const itemsOf = (contentType) =>
        R.chain(R.prop('items'), shelves.filter(R.propEq(contentType, 'contentType')));

      return {
        managePrivacyChoicesUrl: findManageChoicesUrl(itemsOf('privacyHeader')),
        privacyTypes: itemsOf('privacyType').map(cleanPrivacyType)
      };
    });
}

module.exports = privacy;
