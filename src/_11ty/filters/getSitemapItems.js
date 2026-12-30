// returns the pages of a collection with their language variants

function getTranslationKey(url) {
  if (typeof url !== 'string') {
    return undefined;
  }

  const secondSlashIndex = url.indexOf('/', 2);
  return secondSlashIndex === -1 ? url : url.substring(secondSlashIndex);
}

function expandPaginatedItems(item) {
  const pagination = item && item.data && item.data.pagination;
  if (
    !pagination ||
    !Array.isArray(pagination.pages) ||
    !Array.isArray(pagination.hrefs)
  ) {
    return [item];
  }

  // Strip `pagination` so eleventy-plugin-sitemap does not re-expand these
  // items after hreflang links have been computed for each page URL.
  const { pagination: _pagination, ...dataWithoutPagination } = item.data;

  return pagination.pages.map((page, index) => {
    const isPageObject = page && !Array.isArray(page);
    const url = (isPageObject && page.url) || pagination.hrefs[index];
    const date = (isPageObject && page.date) || item.date;
    const translationKey =
      url === item.url ? item.data.translationKey : getTranslationKey(url);

    return {
      url,
      date,
      data: {
        ...dataWithoutPagination,
        translationKey,
      },
    };
  });
}

module.exports = function (collection) {
  const expanded = collection.flatMap(expandPaginatedItems);

  return expanded.map((item, index, all) => {
    return {
      url: item.url,
      date: item.date,
      data: {
        ...item.data,
        sitemap: {
          ...item.data.sitemap,
          links: all
            // Find all the translations of the current item.
            // This assumes that all translated items that belong together
            // have the same `translationKey` value in the front matter.
            .filter(other => {
              return (
                item.data.translationKey !== undefined &&
                other.data.translationKey === item.data.translationKey
              );
            })

            // Map each translation into an alternate link. See https://github.com/ekalinin/sitemap.js/blob/master/api.md#ILinkItem
            // Here we assume each item has a `lang` value in the front
            // matter. See https://support.google.com/webmasters/answer/189077#language-codes
            .map(translation => {
              return {
                url: translation.url,
                lang: translation.data.locale,
              };
            }),
        },
      },
    };
  });
};
