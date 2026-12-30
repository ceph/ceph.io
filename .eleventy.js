const fs = require('fs');
const path = require('path');

// Plugins
const eleventyNavigationPlugin = require('@11ty/eleventy-navigation');
const build = require('./src/_data/build');
const i18n = require('eleventy-plugin-i18n');
const markdownIt = require('markdown-it');
const markdownItAnchor = require('markdown-it-anchor');
const sitemap = require('@quasibit/eleventy-plugin-sitemap');
const translations = require('./src/_data/i18n');
const rssPlugin = require('@11ty/eleventy-plugin-rss');

module.exports = function (eleventyConfig) {
  console.log(process.env.NODE_ENV);

  // Hot-reload site on CSS changes
  eleventyConfig.addWatchTarget('src/css');
  eleventyConfig.addWatchTarget('src/_11ty');

  // Filters
  const filtersDir = `./src/_11ty/filters`;
  eleventyConfig.addFilter('buildImageSrc', require(`${filtersDir}/htmlSafety.js`).buildImageSrc);
  eleventyConfig.addFilter('chunkByYear', require(`${filtersDir}/chunkByYear.js`));
  eleventyConfig.addFilter('cleanCardContent', require(`${filtersDir}/cleanCardContent.js`));
  eleventyConfig.addFilter('cleanSearchRaw', require(`${filtersDir}/cleanSearchRaw.js`));
  eleventyConfig.addFilter('endsWith', require(`${filtersDir}/endsWith.js`));
  eleventyConfig.addFilter('formatDate', require(`${filtersDir}/formatDate.js`));
  eleventyConfig.addFilter('formatMonth', require(`${filtersDir}/formatMonth.js`));
  eleventyConfig.addFilter('formatDateRange', require(`${filtersDir}/formatDateRange.js`));
  eleventyConfig.addFilter('getArticleType', require(`${filtersDir}/getArticleType.js`));
  eleventyConfig.addFilter('getCollectionByTag', require(`${filtersDir}/getCollectionByTag.js`));
  eleventyConfig.addFilter('getCollectionTags', require(`${filtersDir}/getCollectionTags.js`));
  eleventyConfig.addFilter('getItems', require(`${filtersDir}/getItems.js`));
  eleventyConfig.addFilter('getItemsByLocale', require(`${filtersDir}/getItemsByLocale.js`));
  eleventyConfig.addFilter('getItemsInFuture', require(`${filtersDir}/getItemsInFuture.js`));
  eleventyConfig.addFilter('getItemsInPast', require(`${filtersDir}/getItemsInPast.js`));
  eleventyConfig.addFilter('getJobs', require(`${filtersDir}/getJobs.js`));
  eleventyConfig.addFilter('getPrimaryItems', require(`${filtersDir}/getPrimaryItems.js`));
  eleventyConfig.addFilter('getSingleDigitFromDate', require(`${filtersDir}/getSingleDigitFromDate.js`));
  eleventyConfig.addFilter('getSitemapItems', require(`${filtersDir}/getSitemapItems.js`));
  eleventyConfig.addFilter('isInFuture', require(`${filtersDir}/isInFuture.js`));
  eleventyConfig.addFilter('objectValues', require(`${filtersDir}/objectValues.js`));
  eleventyConfig.addFilter('randomize', require(`${filtersDir}/randomize.js`));
  eleventyConfig.addFilter('removeHtml', require(`${filtersDir}/removeHtml.js`));
  eleventyConfig.addFilter('removeTags', require(`${filtersDir}/removeTags.js`));
  eleventyConfig.addFilter('startsWith', require(`${filtersDir}/startsWith.js`));
  eleventyConfig.addFilter('truncate', require(`${filtersDir}/truncate.js`));

  // Layout aliases — TBC if this is bringing enough benefit
  eleventyConfig.addLayoutAlias('base', 'layouts/_base.njk');
  eleventyConfig.addLayoutAlias('blog-post', 'layouts/blog-post.njk');
  eleventyConfig.addLayoutAlias('case-study', 'layouts/case-study.njk');
  eleventyConfig.addLayoutAlias('content', 'layouts/content.njk');
  eleventyConfig.addLayoutAlias('content-simple', 'layouts/content-simple.njk');
  eleventyConfig.addLayoutAlias('content-support', 'layouts/content-support.njk');
  eleventyConfig.addLayoutAlias('event', 'layouts/event.njk');
  eleventyConfig.addLayoutAlias('home', 'layouts/home.njk');
  eleventyConfig.addLayoutAlias('press-release', 'layouts/press-release.njk');
  eleventyConfig.addLayoutAlias('hub-community', 'layouts/hub-community.njk');
  eleventyConfig.addLayoutAlias('hub-developers', 'layouts/hub-developers.njk');
  eleventyConfig.addLayoutAlias('hub-discover', 'layouts/hub-discover.njk');
  eleventyConfig.addLayoutAlias('hub-foundation', 'layouts/hub-foundation.njk');
  eleventyConfig.addLayoutAlias('hub-news', 'layouts/hub-news.njk');
  eleventyConfig.addLayoutAlias('hub-users', 'layouts/hub-users.njk');
  eleventyConfig.addLayoutAlias('listing-blog-posts', 'layouts/listing-blog-posts.njk');
  eleventyConfig.addLayoutAlias('listing-blog-post-categories', 'layouts/listing-blog-post-categories.njk');
  eleventyConfig.addLayoutAlias('listing-blog-search', 'layouts/listing-blog-search.njk');
  eleventyConfig.addLayoutAlias('listing-case-studies', 'layouts/listing-case-studies.njk');
  eleventyConfig.addLayoutAlias('listing-case-study-categories', 'layouts/listing-case-study-categories.njk');
  eleventyConfig.addLayoutAlias('listing-events', 'layouts/listing-events.njk');
  eleventyConfig.addLayoutAlias('listing-event-categories', 'layouts/listing-event-categories.njk');
  eleventyConfig.addLayoutAlias('listing-planet-ceph-articles', 'layouts/listing-planet-ceph-articles.njk');
  eleventyConfig.addLayoutAlias('listing-press-releases', 'layouts/listing-press-releases.njk');
  eleventyConfig.addLayoutAlias('listing-press-release-categories', 'layouts/listing-press-release-categories.njk');
  eleventyConfig.addLayoutAlias('navigation', 'layouts/navigation.njk');

  // Shortcodes
  const shortcodesDir = `./src/_11ty/shortcodes`;
  eleventyConfig.addShortcode('ArticleCard', require(`${shortcodesDir}/ArticleCard.js`));
  eleventyConfig.addShortcode('YouTube', require(`${shortcodesDir}/YouTube.js`));

  // Transforms
  const transformsDir = `./src/_11ty/transforms`;
  eleventyConfig.addTransform('htmlmin', require(`${transformsDir}/html-minifier.js`));

  // Passthrough copy
  eleventyConfig.addPassthroughCopy('./src/assets/**/*.json');
  eleventyConfig.addPassthroughCopy('./src/**/*.{csv,pdf,ods}');

  // Plugins
  eleventyConfig.addPlugin(eleventyNavigationPlugin);
  eleventyConfig.addPlugin(i18n, {
    translations,
    fallbackLocales: {
      '*': 'en',
    },
  });
  eleventyConfig.addPlugin(sitemap, {
    sitemap: {
      hostname: build.isProduction ? 'https://ceph.io' : 'https://develop.ceph.io',
    },
  });
  eleventyConfig.addPlugin(rssPlugin);

  // Markdown overrides
  let markdownLibrary = markdownIt({
    html: true,
    linkify: true,
  }).use(markdownItAnchor, {
    level: [2, 3, 4, 5, 6],
    permalink: true,
    permalinkClass: 'link-anchor',
    permalinkSymbol: '¶',
  });

  // Keep the older posts rendering as they did with markdown-it 12. Since 13 it trims only spaces and tabs from paragraphs
  // and headings, keeping NBSPs that 12 trimmed, and it links URLs before resolving backslash escapes such as \_ in them.
  markdownLibrary.core.ruler.after('block', 'trim_inline', state => {
    for (const token of state.tokens.filter(token => token.type === 'inline')) {
      token.content = token.content.trim();
    }
  });
  markdownLibrary.inline.ruler.disable('linkify');
  markdownLibrary.core.ruler.before('linkify', 'join_text', state => {
    for (const token of state.tokens.filter(token => token.type === 'inline')) {
      token.children = token.children.reduce((children, child) => {
        const last = children[children.length - 1];
        if (child.type === 'text_special') child.type = 'text';
        if (child.type === 'text' && last && last.type === 'text') last.content += child.content;
        else children.push(child);
        return children;
      }, []);
    }
  });

  eleventyConfig.setLibrary('md', markdownLibrary);

  // Run after the build ends
  eleventyConfig.on('afterBuild', () => {
    require('./scripts/search-index.js');
  });

  eleventyConfig.setServerOptions({
    onRequest: {
      // Dev mode redirect for root path to default language
      '/': () => ({ status: 302, headers: { location: '/en/' } }),

      // 404 on --serve for anything not in dist; the dev server's own scripts live under /.11ty/
      // https://www.11ty.dev/docs/quicktips/not-found/#with-serve
      '/*': ({ url }) => {
        let pathname = url.pathname;
        try {
          pathname = decodeURIComponent(pathname);
        } catch (error) {}
        if (pathname.startsWith('/.11ty/') || fs.existsSync(path.join('dist', pathname)) || !fs.existsSync('dist/en/404.html')) return;
        return {
          status: 404,
          headers: { 'content-type': 'text/html; charset=utf-8' },
          body: fs.readFileSync('dist/en/404.html', 'utf8'),
        };
      },
    },
  });

  // Configuration
  eleventyConfig.setDataDeepMerge(true);
  // TBC if this is a bit heavy-handed
  // See https://www.11ty.dev/docs/data-deep-merge/

  return {
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
    dir: {
      input: 'src',
      output: 'dist',
    },
  };
};
