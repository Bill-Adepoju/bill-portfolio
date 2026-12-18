/**
 * Time-travel: pressing a command-log step pins it, scrolls to the section it tested and
 * outlines that section in the step's state colour (see .snapshot-target in index.astro).
 */
const steps = [...document.querySelectorAll<HTMLButtonElement>('[data-log-step]')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function pin(step: HTMLButtonElement, scroll: boolean): void {
  for (const other of steps) {
    other.setAttribute('aria-pressed', String(other === step));
  }
  for (const pinned of document.querySelectorAll<HTMLElement>('[data-snapshot]')) {
    delete pinned.dataset.snapshot;
  }

  const target = document.getElementById(step.dataset.target ?? '');
  if (!target) return;
  target.dataset.snapshot = step.dataset.state ?? 'passed';
  if (scroll) {
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }
}

for (const step of steps) {
  step.addEventListener('click', () => {
    pin(step, true);
  });
}

const initial = steps.find((step) => step.getAttribute('aria-pressed') === 'true');
if (initial) pin(initial, false);
