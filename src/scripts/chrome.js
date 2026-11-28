const siteIndex = document.querySelector('.site-index');
const readingProgress = document.querySelector('.reading-progress');

if (readingProgress) {
  let frame;
  function updateProgress() {
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    readingProgress.style.setProperty('--read', scrollRange > 0 ? window.scrollY / scrollRange : 0);
  }

  function queueProgressUpdate() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(updateProgress);
  }

  window.addEventListener('scroll', queueProgressUpdate, { passive: true });
  window.addEventListener('resize', queueProgressUpdate);
  updateProgress();
}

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
