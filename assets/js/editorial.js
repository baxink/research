const siteHeader = document.querySelector('.site-header');
const siteIndex = document.querySelector('.site-index');
const readingProgress = document.querySelector('.reading-progress');

function updateHeader() {
  siteHeader.classList.toggle('is-scrolled', window.scrollY > 44);
  if (readingProgress) {
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    readingProgress.style.setProperty('--read', scrollRange > 0 ? window.scrollY / scrollRange : 0);
  }
}
let headerFrame;
function queueHeaderUpdate() {
  cancelAnimationFrame(headerFrame);
  headerFrame = requestAnimationFrame(updateHeader);
}
window.addEventListener('scroll', queueHeaderUpdate, {passive: true});
window.addEventListener('resize', queueHeaderUpdate);
updateHeader();

document.addEventListener('pointerdown', (event) => {
  if (siteIndex.open && !siteIndex.contains(event.target)) siteIndex.open = false;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && siteIndex.open) {
    siteIndex.open = false;
    siteIndex.querySelector('summary').focus();
  }
});

const themeButton = document.querySelector('.theme-button');
const documentRoot = document.documentElement;
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

function updateThemeButton() {
  const dark = documentRoot.dataset.color
    ? documentRoot.dataset.color === 'dark'
    : prefersDark.matches;

  themeButton.textContent = dark ? '浅色' : '深色';
  themeButton.setAttribute('aria-label', dark ? '切换为浅色主题' : '切换为深色主题');
  return dark;
}

themeButton.addEventListener('click', () => {
  const next = updateThemeButton() ? 'light' : 'dark';
  documentRoot.dataset.color = next;
  try {
    localStorage.setItem('sukha-color', next);
  } catch {}
  updateThemeButton();
});
prefersDark.addEventListener('change', updateThemeButton);
updateThemeButton();
themeButton.hidden = false;

const tableOfContents = document.querySelector('[data-toc]');
if (tableOfContents) {
  const headings = document.querySelectorAll('#article-body :is(h2, h3)[id]');
  const items = tableOfContents.querySelector('ol');

  for (const heading of headings) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    item.dataset.level = heading.tagName.slice(1);
    link.href = '#' + encodeURIComponent(heading.id);
    link.textContent = heading.textContent;
    item.append(link);
    items.append(item);
  }
  tableOfContents.hidden = !headings.length;
  const tocDetails = tableOfContents.querySelector('details');
  tocDetails.open = window.matchMedia('(min-width: 901px)').matches;
}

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
