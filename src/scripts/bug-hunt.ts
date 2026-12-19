/**
 * Bug hunt: 7 planted bugs across the site. Reporting one fixes it, bumps the footer
 * counter and says so in a toast; finding all 7 unlocks the CV download in the toast.
 * Found bugs are kept in localStorage, which can be missing or throw (private windows,
 * blocked storage), so every access is guarded and the hunt still works for one page.
 */
import { profile } from '../data/profile.ts';

const KEY = 'bill.adepoju:bugs-found';
const TOTAL = 7;

function load(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    const ids: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

function save(found: Set<string>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...found]));
  } catch {
    // Storage blocked: the count still holds for this page view.
  }
}

const found = load();
const toast = document.querySelector<HTMLElement>('[data-bug-toast]');
let hideTimer: number | undefined;

function fix(bug: HTMLElement): void {
  // A bug with no separate fixed version is fixed in place: its content moves out of
  // the button, minus the wrong selector override.
  const fixed = bug.querySelector('.bug-fixed');
  const report = bug.querySelector('.bug-report');
  if (fixed && report && !fixed.textContent.trim()) {
    fixed.append(...report.childNodes);
    for (const el of fixed.querySelectorAll('[data-inspect-as]'))
      el.removeAttribute('data-inspect-as');
  }
  bug.classList.add('is-fixed');
}

function updateCount(): void {
  for (const el of document.querySelectorAll('[data-bug-count]')) {
    el.textContent = String(Math.min(found.size, TOTAL));
  }
}

function say(message: string, unlocked: boolean): void {
  if (!toast) return;
  window.clearTimeout(hideTimer);
  const p = document.createElement('p');
  p.append(message);
  if (unlocked) {
    const link = document.createElement('a');
    link.href = profile.cvPdf;
    link.download = '';
    link.textContent = 'download the CV (PDF)';
    p.append(' ', link);
  }
  toast.replaceChildren(p);
  // A single find clears itself; the unlock stays so the link can be used.
  if (!unlocked)
    hideTimer = window.setTimeout(() => {
      toast.replaceChildren();
    }, 5000);
}

for (const bug of document.querySelectorAll<HTMLElement>('[data-bug]')) {
  const id = bug.dataset.bug ?? '';
  if (found.has(id)) fix(bug);

  bug.querySelector('.bug-report')?.addEventListener('click', () => {
    const isNew = !found.has(id);
    found.add(id);
    save(found);
    fix(bug);
    // Links broken by a bug reported elsewhere (the dead cv.report link is reported on the 404).
    for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-bug-link]')) {
      if (found.has(link.dataset.bugLink ?? '') && link.dataset.fixedHref) {
        link.href = link.dataset.fixedHref;
      }
    }

    updateCount();
    // Keep keyboard focus on the fix rather than losing it with the removed button.
    bug.querySelector<HTMLElement>('.bug-fixed a, .bug-fixed button')?.focus();

    const n = Math.min(found.size, TOTAL);
    if (n === TOTAL && isNew) {
      say(`${String(TOTAL)}/${String(TOTAL)} bugs found. All fixed, CV unlocked:`, true);
    } else {
      say(`bug ${String(n)}/${String(TOTAL)} found and fixed: ${bug.dataset.note ?? ''}`, false);
    }
  });
}

// Links broken by a bug reported elsewhere (the dead cv.report link is reported on the 404).
for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-bug-link]')) {
  if (found.has(link.dataset.bugLink ?? '') && link.dataset.fixedHref) {
    link.href = link.dataset.fixedHref;
  }
}

updateCount();
