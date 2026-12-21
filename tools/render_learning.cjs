// Produce readable lesson HTML from the same catalogue used by the site router.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');

const dist = path.resolve(process.argv[2] || path.join(__dirname, '..', 'dist'));
global.window = {};
require(path.join(dist, 'catalog.js'));
require(path.join(dist, 'learn.js'));
const {chapters, renderStatic} = window.QPlayLearn;
const markup = renderStatic();

const slugs = chapters.map(chapter => chapter.slug);
const articleSlugs = Array.from(markup.matchAll(/<article\b[^>]*\bid="learn\/([^"]+)"/g), match => match[1]);
if (!slugs.length || new Set(slugs).size !== slugs.length || JSON.stringify(articleSlugs) !== JSON.stringify(slugs)) {
  throw new Error('The HTML reader must contain one complete article for each catalogue entry, in order.');
}
for (const {slug, label} of chapters) {
  if (!markup.includes('href="#learn/' + slug + '"') || !markup.includes('>' + label + '<')) {
    throw new Error('Missing chapter link or label in the HTML reader: ' + slug);
  }
}

const index = path.join(dist, 'index.html');
const original = fs.readFileSync(index, 'utf8');
const section = /<!-- qplay:learning-start -->[\s\S]*?<!-- qplay:learning-end -->/;
const homeLink = /(<a\b[^>]* data-learning-overview>)[^<]*(<\/a>)/;
const slot = original.match(section);
const firstScript = original.search(/<script\b/i);
if (!slot || firstScript < 0 || slot.index + slot[0].length > firstScript || !homeLink.test(original)) {
  throw new Error('Place the static learning section before the first script and provide the home study link.');
}
const result = original
  .replace(section, () => '<!-- qplay:learning-start -->\n' + markup + '\n      <!-- qplay:learning-end -->')
  .replace(homeLink, (_, opening, closing) => opening + '개념 학습 ' + chapters.length + '장 보기' + closing)
  .replace(/(<(?:script src|link rel="stylesheet" href)=")([\w.-]+\.(?:js|css))(?:\?v=[\w.-]+)?(")/g,
    (_, before, file, after) => {
      const digest = createHash('sha256').update(fs.readFileSync(path.join(dist, file))).digest('hex').slice(0, 12);
      return before + file + '?v=' + digest + after;
    });

if (result !== original) {
  const temp = index + '.' + process.pid + '.tmp';
  try {
    fs.writeFileSync(temp, result, {mode:fs.statSync(index).mode});
    fs.renameSync(temp, index);
  } finally {
    fs.rmSync(temp, {force:true});
  }
}
