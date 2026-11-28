import { toText } from 'hast-util-to-text';

export function rehypeEditorial() {
  return (tree, file) => {
    const legacyIds = new Map();
    const occurrences = new Map();
    const elements = [];

    function collect(node) {
      if (node.type === 'element') elements.push(node);
      if (!node.children) return;

      node.children = node.children.map((child) => {
        collect(child);
        if (child.type !== 'element' || child.tagName !== 'table') return child;

        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrapper'], tabIndex: 0, role: 'region', ariaLabel: '表格，可横向滚动' },
          children: [child],
        };
      });
    }

    collect(tree);

    // Preserve public citation fragments, including repeated references to one note.
    for (const { properties } of elements) {
      if (!Object.hasOwn(properties, 'dataFootnoteRef')) continue;

      const target = decodeURIComponent(properties.href.slice(1));
      const key = target.replace(/^user-content-fn-/, '');
      const previous = occurrences.get(key) ?? 0;
      legacyIds.set(target, `fn:${key}`);
      legacyIds.set(properties.id, `fnref:${key}${previous ? `:${previous}` : ''}`);
      occurrences.set(key, previous + 1);
    }

    for (const { properties } of elements) {
      if (legacyIds.has(properties.id)) properties.id = legacyIds.get(properties.id);

      if (Object.hasOwn(properties, 'dataFootnoteRef') || Object.hasOwn(properties, 'dataFootnoteBackref')) {
        const target = legacyIds.get(decodeURIComponent(properties.href.slice(1)));
        if (target) properties.href = `#${encodeURIComponent(target)}`;
      }
    }

    file.data.astro.frontmatter.searchText = toText(tree).replace(/\s+/g, ' ').trim();
  };
}
