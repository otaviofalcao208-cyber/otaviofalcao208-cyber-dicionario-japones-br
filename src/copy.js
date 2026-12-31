
(() => {
  const selector = '.entry > h3, .entry > .reading.kotoba-word-furigana';
  const status = document.getElementById('word-copy-status');
  let press;
  let hideTimer;

  function notify(message) {
    clearTimeout(hideTimer);
    status.textContent = message;
    hideTimer = setTimeout(() => { status.textContent = ''; }, 1800);
  }

  async function copyWord(element) {
    const copy = element.cloneNode(true);
    copy.querySelectorAll('rt, rp, .kotoba-romaji').forEach(node => node.remove());
    const word = copy.textContent.trim();
    if (!word) return;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(word);
      } else {
        const field = document.createElement('textarea');
        const previousFocus = document.activeElement;
        field.value = word;
        field.readOnly = true;
        field.style.cssText = 'position:fixed;top:0;left:-9999px';
        document.body.append(field);
        try {
          field.select();
          if (!document.execCommand('copy')) throw new Error();
        } finally {
          field.remove();
          previousFocus?.focus({ preventScroll: true });
        }
      }
      notify('Copiado: ' + word);
    } catch {
      notify('Não foi possível copiar a palavra.');
    }
  }

  document.getElementById('entries').addEventListener('click', event => {
    const button = event.target.closest('button[data-copy-word]');
    const heading = button?.closest('.entry')?.querySelector('h3');
    if (heading) copyWord(heading);
  });

  let mouseTimer;
  function cancelPress() {
    clearTimeout(mouseTimer);
    press = null;
  }
  function finishPress() {
    const element = press?.element;
    cancelPress();
    if (element?.isConnected) copyWord(element);
  }

  document.addEventListener('pointerdown', event => {
    cancelPress();
    const element = event.target.closest(selector);
    if (event.isPrimary && event.button === 0 && element) {
      press = { element, id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp };
      if (event.pointerType === 'mouse') mouseTimer = setTimeout(finishPress, 500);
    }
  });
  function moved(event) {
    return Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10;
  }
  document.addEventListener('pointermove', event => {
    if (press?.id === event.pointerId && moved(event)) cancelPress();
  });
  document.addEventListener('pointerup', event => {
    if (press?.id !== event.pointerId) return;
    if (!moved(event) && event.timeStamp - press.start >= 500) {
      finishPress();
    } else {
      cancelPress();
    }
  });
  document.addEventListener('contextmenu', event => {
    if (press && press.element.contains(event.target)) event.preventDefault();
  });
  document.addEventListener('pointercancel', cancelPress);
  window.addEventListener('blur', cancelPress);
})();
