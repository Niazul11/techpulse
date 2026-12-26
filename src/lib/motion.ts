// Page changes with a view transition: the page fades, and the picture of the product
// that was opened grows from its card into the product page (and shrinks back).
import { flushSync } from 'react-dom';

// The picture of this product that can be seen on the screen now, if there is one.
function visiblePicture(id: string) {
  return [...document.querySelectorAll<HTMLElement>(`[data-picture="${CSS.escape(id)}"]`)].find((el) => {
    const { top, bottom } = el.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });
}

export function changePage(update: () => void, productId?: string) {
  const now = () => flushSync(update);
  // Browsers without view transitions, and people who want less motion, get the new page straight away.
  if (!document.startViewTransition || document.documentElement.dataset.motion === 'reduce') return now();

  const mark = (name: string) => {
    const picture = productId ? visiblePicture(productId) : undefined;
    if (picture) picture.style.viewTransitionName = name;
    return picture;
  };
  const before = mark('product-picture');
  let after: HTMLElement | undefined;
  const transition = document.startViewTransition(() => {
    if (before) before.style.viewTransitionName = '';
    now();
    if (before) after = mark('product-picture');
  });
  // "ready" fails when the animation is skipped, for example in a hidden tab. The page still changes.
  transition.ready.catch(() => {});
  transition.finished.finally(() => {
    if (after) after.style.viewTransitionName = '';
  });
}
