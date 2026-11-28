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
let storedTheme;
try {
  storedTheme = localStorage.getItem('sukha-color');
} catch {}

function syncThemeButton() {
  const dark = documentRoot.dataset.theme === 'dark';
  const label = dark ? '切换为浅色主题' : '切换为深色主题';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
}

themeButton.addEventListener('click', () => {
  storedTheme = documentRoot.dataset.theme === 'dark' ? 'light' : 'dark';
  documentRoot.dataset.theme = storedTheme;

  try {
    localStorage.setItem('sukha-color', storedTheme);
  } catch {}

  syncThemeButton();
});

prefersDark.addEventListener('change', ({ matches }) => {
  if (storedTheme === 'light' || storedTheme === 'dark') return;
  documentRoot.dataset.theme = matches ? 'dark' : 'light';
  syncThemeButton();
});

syncThemeButton();
themeButton.hidden = false;
