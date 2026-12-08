import { createStadium } from './engine';
import overlay from './overlay';
import { stadiumRef } from './ref';

// One engine for the whole app: building 36k seats is expensive, so the scene is
// created once, kept alive between pages and paused when the tickets page closes.
let root = null;
let promise = null;
let api = null;
export const handlers = { onCheckout: null, onHash: null };

export function getRoot() {
  if (!root) {
    root = document.createElement('div');
    root.className = 'stadium-root';
    root.innerHTML = overlay;
  }
  return root;
}

export function getStadium(lang) {
  if (!promise) {
    promise = createStadium(getRoot(), {
      lang,
      onCheckout: (p) => handlers.onCheckout?.(p),
      onHash: (h) => handlers.onHash?.(h),
    }).then((a) => (stadiumRef.api = api = a));
  }
  return promise;
}

export const stadiumApi = () => api;
