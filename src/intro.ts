// Shared "intro finished" signal, so the hero can wait for the loader before animating in.
const state = { done: false };

export const isIntroDone = () => state.done;

export function whenIntroDone(): Promise<void> {
  if (state.done) return Promise.resolve();
  return new Promise(res => window.addEventListener('intro:done', () => res(), { once: true }));
}

export function markIntroDone() {
  if (state.done) return;
  state.done = true;
  document.documentElement.classList.add('intro-done');
  window.dispatchEvent(new Event('intro:done'));
}
