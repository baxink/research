'use strict';

const MarkdownIt = require('markdown-it');
const footnote = require('markdown-it-footnote');
const parser = new MarkdownIt({ html: true, breaks: true, linkify: true });
parser.use(footnote);

// Match Kramdown section IDs so bookmarked headings still work.
parser.core.ruler.push('legacy-heading-ids', function (state) {
  const seen = new Map();
  state.tokens.forEach((token, index) => {
    if (token.type !== 'heading_open') return;
    const title = state.tokens[index + 1].children.map(child => child.content).join('');
    const base = title.trim().toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu, '')
      .replace(/\s+/g, '-');
    const serial = seen.get(base) || 0;
    seen.set(base, serial + 1);
    token.attrSet('id', serial === 0 ? base : base + '-' + serial);
  });
});

// Keep old named note IDs and reference suffixes, including repeated
// citations and their return links.
parser.renderer.rules.footnote_anchor_name = function (tokens, index) {
  const meta = tokens[index].meta;
  return ':' + (meta.label ?? (meta.id + 1));
};

function render(data, options) {
  return options && options.inline ? parser.renderInline(data.text) : parser.render(data.text);
}

hexo.extend.renderer.register('md', 'html', render, true);
hexo.extend.renderer.register('markdown', 'html', render, true);
