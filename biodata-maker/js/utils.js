/* Shared DOM, formatting, clipboard, and image helpers */
window.Bio = window.Bio || {};

window.Bio.utils = {
  $(selector, root = document) {
    return root.querySelector(selector);
  },

  esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
  },

  btn(action, label, isMain = false, extra = '') {
    return `<button type="button" data-a="${action}" ${extra} class="${isMain ? 'main' : ''}">${label}</button>`;
  },

  range(start, end) {
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  },

  pad(n) {
    return String(n).padStart(2, '0');
  },

  async copyText(text, fallbackInput) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (fallbackInput) {
        fallbackInput.select();
        document.execCommand('copy');
      }
    }
  },

  async compressImage(file) {
    const { MAX_PHOTO_DIMENSION, JPEG_QUALITY } = window.Bio.CONFIG;
    const img = await createImageBitmap(file);
    const scale = Math.min(1, MAX_PHOTO_DIMENSION / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    if (typeof img.close === 'function') img.close();
    return canvas.toDataURL('image/jpeg', JPEG_QUALITY);
  },
};
