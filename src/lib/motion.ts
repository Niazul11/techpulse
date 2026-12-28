// Page changes with a view transition: the page fades, and the picture of the product
// that was opened grows from its card into the product page (and shrinks back).
import { useEffect, useState } from 'react';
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

const wantsLessMotion = () => document.documentElement.dataset.motion === 'reduce';

// Sends a copy of the product's picture to the cart button, so it is clear where the product went.
export function flyToCart(productId: string) {
  const picture = visiblePicture(productId);
  const cart = document.querySelector<HTMLElement>('[data-cart]');
  if (!picture || !cart || wantsLessMotion()) return;
  const from = picture.getBoundingClientRect();
  const to = cart.getBoundingClientRect();
  const size = Math.min(from.width, 160);
  const copy = picture.cloneNode() as HTMLElement;
  copy.removeAttribute('data-picture');
  copy.className = '';
  Object.assign(copy.style, {
    position: 'fixed', zIndex: '80', pointerEvents: 'none', objectFit: 'cover', borderRadius: '9px',
    left: `${from.left + (from.width - size) / 2}px`, top: `${from.top + (from.height - size) / 2}px`, width: `${size}px`, height: `${size}px`,
  });
  document.body.append(copy);
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.top + to.height / 2 - (from.top + from.height / 2);
  const flight = copy.animate(
    [
      { transform: 'none', opacity: 1 },
      { transform: `translate(${x * 0.55}px, ${y * 0.75}px) scale(0.6)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${x}px, ${y}px) scale(0.12)`, opacity: 0.4 },
    ],
    { duration: 620, easing: 'cubic-bezier(0.3, 0.1, 0.3, 1)' },
  );
  flight.onfinish = flight.oncancel = () => copy.remove();
}

// Runs an update that moves one order card, so the card is seen sliding to its new column.
export function slideOrder(id: number, update: () => void) {
  const now = () => flushSync(update);
  if (!document.startViewTransition || wantsLessMotion()) return now();
  const mark = (name: string) => {
    const card = document.querySelector<HTMLElement>(`[data-order="${id}"]`);
    if (card) card.style.viewTransitionName = name;
  };
  mark('moving-order');
  const transition = document.startViewTransition(() => {
    now();
    mark('moving-order');
  });
  transition.ready.catch(() => {});
  transition.finished.finally(() => mark(''));
}

// Counts from 0 up to the number the first time it is shown.
export function useCountUp(target: number) {
  const [shown, setShown] = useState(() => (wantsLessMotion() ? target : 0));
  useEffect(() => {
    if (wantsLessMotion()) return setShown(target);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(time) {
      const part = Math.min(1, Math.max(0, time - start) / 700);
      setShown(Math.round(target * (1 - (1 - part) ** 3)));
      if (part < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return shown;
}
