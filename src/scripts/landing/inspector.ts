/**
 * Selector inspector: hovering or focusing anything with a data-testid (in the main content
 * or the command log) shows a tag above it with the selector a test would use to find it.
 */
const tag = document.querySelector<HTMLElement>('[data-testid="selector-tag"]');
const scopes = [...document.querySelectorAll<HTMLElement>('main, [data-testid="command-log"]')];
const GAP = 4;
const EDGE = 8;

function testable(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  const el = node.closest<HTMLElement>('[data-testid]');
  if (!el || el === tag) return null;
  return scopes.some((scope) => scope.contains(el)) ? el : null;
}

function show(el: HTMLElement): void {
  if (!tag) return;
  // data-inspect-as: the bug-hunt element whose tag is (deliberately) wrong.
  tag.textContent = `[data-testid=${el.dataset.inspectAs ?? el.dataset.testid ?? ''}]`;
  tag.hidden = false;

  const box = el.getBoundingClientRect();
  const viewport = document.documentElement.clientWidth;
  const left = Math.max(EDGE, Math.min(box.left, viewport - tag.offsetWidth - EDGE));
  const top = Math.max(0, box.top + window.scrollY - tag.offsetHeight - GAP);
  tag.style.transform = `translate(${String(Math.round(left + window.scrollX))}px, ${String(Math.round(top))}px)`;
}

function hide(): void {
  if (tag) tag.hidden = true;
}

if (tag) {
  for (const scope of scopes) {
    scope.addEventListener('pointerover', (event) => {
      const el = testable(event.target);
      if (el) show(el);
      else hide();
    });
    scope.addEventListener('pointerleave', hide);
    scope.addEventListener('focusin', (event) => {
      const el = testable(event.target);
      if (el) show(el);
      else hide();
    });
    scope.addEventListener('focusout', hide);
  }
  window.addEventListener('resize', hide);
}
