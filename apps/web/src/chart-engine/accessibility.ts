/** Keyboard support around the pinned upstream UI; canvas drawing remains pointer based. */
export function enhanceChartAccessibility() {
  let previous: HTMLElement | null = null;
  let openModal: HTMLElement | null = null;
  const update = () => {
    const modal = document.querySelector<HTMLElement>('.klinecharts-pro-modal');
    if (modal !== openModal) {
      if (modal) {
        previous = document.activeElement as HTMLElement | null;
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute(
          'aria-label',
          modal.querySelector('.title-container')?.textContent?.trim() || 'Tùy chỉnh biểu đồ',
        );
        modal.querySelector<HTMLElement>('input, button, [tabindex="0"], .close-icon')?.focus();
      } else if (openModal) previous?.focus();
      openModal = modal;
    }
    const controls = document.querySelectorAll<HTMLElement>(
      '.klinecharts-pro-period-bar .item, .klinecharts-pro-period-bar .symbol, .klinecharts-pro-button, .klinecharts-pro-modal .close-icon, .klinecharts-pro-select .drop-down-container li',
    );
    controls.forEach((control) => {
      if (control.dataset.keyboardReady) return;
      control.dataset.keyboardReady = 'true';
      if (!['BUTTON', 'INPUT', 'SELECT'].includes(control.tagName)) {
        control.setAttribute('role', 'button');
        control.setAttribute('tabindex', '0');
        control.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            control.dispatchEvent(new MouseEvent('click', { bubbles: true }));
          }
        });
      }
      if (control.classList.contains('close-icon'))
        control.setAttribute('aria-label', 'Đóng hộp thoại');
    });
  };
  const observer = new MutationObserver(update);
  observer.observe(document.body, { childList: true, subtree: true });
  update();
  const key = (event: KeyboardEvent) => {
    if (!openModal) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      openModal
        .querySelector<HTMLElement>('.close-icon')
        ?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
    if (event.key !== 'Tab') return;
    const nodes = [
      ...openModal.querySelectorAll<HTMLElement>('button, input, select, [tabindex="0"]'),
    ].filter((node) => node.getClientRects().length > 0);
    if (!nodes.length) return;
    const first = nodes[0],
      last = nodes.at(-1)!;
    if (
      event.shiftKey &&
      (document.activeElement === first || !openModal.contains(document.activeElement))
    ) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  document.addEventListener('keydown', key);
  return () => {
    observer.disconnect();
    document.removeEventListener('keydown', key);
  };
}
