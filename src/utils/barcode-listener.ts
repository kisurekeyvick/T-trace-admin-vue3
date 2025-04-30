// utils/barcode-listener.ts

export const setupScannerListener = (
  callback: (code: string) => void
) => {
  const SCAN_INTERVAL =  60;
  const MIN_LENGTH =  4;
  const ENTER_KEY = 'Enter';

  let buffer = '';
  let timeout: ReturnType<typeof setTimeout> | null = null;

  const isIgnorableKey = (key: string) => {
    // 排除修饰键、导航键等
    return [
      'Shift', 'Control', 'Alt', 'CapsLock', 'Tab', 'Meta',
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'Escape', 'Backspace'
    ].includes(key);
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (timeout) clearTimeout(timeout);

    if (event.key === ENTER_KEY) {
      if (buffer.length >= MIN_LENGTH) {
        try {
          callback(buffer);
        } catch (err) {
          console.error('扫码处理异常：', err);
        }
      }
      buffer = '';
      return;
    }

    if (isIgnorableKey(event.key)) return;

    buffer += event.key;

    timeout = setTimeout(() => {
      buffer = '';
    }, SCAN_INTERVAL);
  };

  window.addEventListener('keydown', handleKeydown);

  return () => {
    window.removeEventListener('keydown', handleKeydown);
  };
};
