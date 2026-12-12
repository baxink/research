const searchPanel = document.querySelector('[data-search]');
if (searchPanel) {
  const controls = searchPanel.querySelector('[data-search-controls]');
  const input = controls.querySelector('input');
  const status = controls.querySelector('[role="status"]');
  const results = controls.querySelector('ul');
  const fallback = searchPanel.querySelector('[data-search-fallback]');

  const normalize = (value) => value.normalize('NFKC').toLowerCase();

  fetch(searchPanel.dataset.index)
    .then((response) => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    })
    .then((entries) => {
      const index = entries.map((entry) => ({
        ...entry,
        searchable: normalize([entry.title, ...entry.topics, entry.text].join(' '))
      }));

      function renderResults() {
        const query = normalize(input.value.trim());
        const terms = query ? query.split(/\s+/) : [];
        const matches = terms.length
          ? index.filter((entry) => terms.every((term) => entry.searchable.includes(term)))
          : [];

        results.replaceChildren();
        status.textContent = terms.length ? `找到 ${matches.length} 篇文章` : '';

        for (const entry of matches) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          const metadata = document.createElement('p');

          link.href = entry.url;
          link.textContent = entry.title;
          metadata.textContent = [entry.date, ...entry.topics].join(' · ');

          item.append(link, metadata);
          results.append(item);
        }
      }

      input.value = new URLSearchParams(location.search).get('q') || '';
      input.addEventListener('input', renderResults);
      fallback.hidden = true;
      controls.hidden = false;
      renderResults();
    })
    .catch(() => {
      fallback.prepend('搜索暂不可用。');
    });
}
