const art = document.querySelector('[data-glyph-art]');
const desktop = window.matchMedia('(min-width: 701px)');
const darkPreference = window.matchMedia('(prefers-color-scheme: dark)');

if (art) {
  const plate = art.closest('.plate-art');
  const image = plate.querySelector('img');
  const ink = art.getContext('2d');
  const sample = document.createElement('canvas');
  const sampleInk = sample.getContext('2d', {willReadFrequently: true});
  const glyphs = ['·', '–', '=', '+', '*', '#', '×', 'S', '@'];
  let frame;

  function paint() {
    if (!desktop.matches || !image.complete || !image.naturalWidth || !ink || !sampleInk) return;

    const width = plate.clientWidth;
    const height = plate.clientHeight;
    if (!width || !height) return;

    const step = Math.max(7.5, width / 190);
    const line = step * 1.64;
    const columns = Math.ceil(width / step);
    const rows = Math.ceil(height / line);
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const cropWidth = width / scale;
    const cropHeight = height / scale;
    const position = getComputedStyle(image).objectPosition.split(' ').map((value) => parseFloat(value) / 100);
    const left = (image.naturalWidth - cropWidth) * (position[0] || 0);
    const top = (image.naturalHeight - cropHeight) * (position[1] || 0);

    sample.width = columns;
    sample.height = rows;
    sampleInk.drawImage(image, left, top, cropWidth, cropHeight, 0, 0, columns, rows);
    const sampled = sampleInk.getImageData(0, 0, columns, rows).data;

    const ratio = Math.min(window.devicePixelRatio, 2);
    art.width = Math.ceil(width * ratio);
    art.height = Math.ceil(height * ratio);
    ink.scale(ratio, ratio);
    ink.font = `${step * 1.45}px monospace`;
    ink.textBaseline = 'middle';
    ink.textAlign = 'center';

    const dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
    const palette = dark
      ? ['151 205 222', '192 177 231', '226 192 175', '163 213 198']
      : ['18 65 91', '94 69 104', '96 72 57', '42 85 79'];
    const shades = palette.map((tone) => glyphs.map((_, density) => {
      const opacity = .19 + density * .061;
      return `rgb(${tone} / ${opacity})`;
    }));

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const index = (y * columns + x) * 4;
        const pixel = sampled[index];
        const grain = Math.sin(x * .43 + y * .21) * .65;
        const density = Math.min(glyphs.length - 1, Math.round(1 + grain + (255 - pixel) / 28));
        const wave = Math.sin(x * .09 + y * .12) + Math.cos(y * .18 - x * .03);
        const hue = Math.min(shades.length - 1, Math.floor((wave + 2) * .98));

        ink.fillStyle = shades[hue][density];
        ink.fillText(glyphs[density], (x + .5) * step, (y + .5) * line);
      }
    }

    plate.dataset.glyphReady = '';
  }

  function queuePaint() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(paint);
  }

  image.addEventListener('load', queuePaint);
  new ResizeObserver(queuePaint).observe(plate);
  new MutationObserver(queuePaint).observe(document.documentElement, {attributeFilter: ['data-color']});
  desktop.addEventListener('change', queuePaint);
  darkPreference.addEventListener('change', queuePaint);
  queuePaint();
}
