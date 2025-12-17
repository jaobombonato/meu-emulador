/**
 * Runtime Guard — versão corrigida (DataClone-safe)
 */

export type RuntimeError = {
  type: 'runtime' | 'promise' | 'render';
  message: string;
  stack?: string;
  source?: string;
};

/* =========================================================
 * SCRIPT INJETADO (FONTE DA VERDADE)
 * ======================================================= */

export function getGuardScriptCode(): string {
  return `
(function () {
  if (window.__TSX_GUARD_INSTALLED__) return;
  window.__TSX_GUARD_INSTALLED__ = true;

  function safeSerialize(value) {
    try {
      if (typeof value === 'function') {
        return '[Function]';
      }
      if (value instanceof Error) {
        return {
          message: value.message,
          stack: value.stack
        };
      }
      if (typeof value === 'object') {
        return JSON.parse(JSON.stringify(value));
      }
      return value;
    } catch {
      return '[Unserializable]';
    }
  }

  function send(type, payload) {
    window.parent.postMessage(
      { type, ...payload },
      '*'
    );
  }

  // Console interception (SAFE)
  ['log', 'warn', 'error'].forEach(function(level) {
    const original = console[level];
    console[level] = function () {
      send('TSX_CONSOLE', {
        level,
        data: Array.from(arguments).map(safeSerialize)
      });
      return original.apply(console, arguments);
    };
  });

  // Erros JS síncronos
  window.onerror = function (message, source, line, col, error) {
    send('TSX_RUNTIME_ERROR', {
      error: {
        type: 'runtime',
        message: String(message),
        source: source ? source + ':' + line + ':' + col : undefined,
        stack: error && error.stack ? error.stack : undefined,
      }
    });
    return true;
  };

  // Promises rejeitadas
  window.onunhandledrejection = function (event) {
    send('TSX_RUNTIME_ERROR', {
      error: {
        type: 'promise',
        message:
          event.reason && event.reason.message
            ? event.reason.message
            : 'Unhandled promise rejection',
        stack: event.reason && event.reason.stack
          ? event.reason.stack
          : undefined,
      }
    });
  };

  // Hook para React ErrorBoundary
  window.__TSX_RUNTIME_REPORT__ = function (error) {
    send('TSX_RUNTIME_ERROR', {
      error: {
        type: 'render',
        message: error && error.message
          ? error.message
          : 'Render error',
        stack: error && error.stack ? error.stack : undefined,
      }
    });
  };
})();
  `.trim();
}

/* =========================================================
 * FALLBACK VIA IFRAME (RARO)
 * ======================================================= */

export function attachRuntimeGuard(iframe: HTMLIFrameElement): void {
  if (!iframe) return;
  const win = iframe.contentWindow;
  if (!win) return;
  if ((win as any).__TSX_GUARD_INSTALLED__) return;

  win.onerror = (message, source, line, col, error) => {
    emitError({
      type: 'runtime',
      message: String(message),
      source: source ? `${source}:${line}:${col}` : undefined,
      stack: error?.stack,
    });
    return true;
  };

  win.onunhandledrejection = (event: PromiseRejectionEvent) => {
    emitError({
      type: 'promise',
      message: event.reason?.message || 'Unhandled rejection',
      stack: event.reason?.stack,
    });
  };
}

/* =========================================================
 * LISTENER NO APP PRINCIPAL
 * ======================================================= */

export function createErrorListener(
  onError: (error: RuntimeError) => void
): (event: MessageEvent) => void {
  return (event: MessageEvent) => {
    if (event.data?.type === 'TSX_RUNTIME_ERROR' && event.data.error) {
      onError(event.data.error);
    }
  };
}

function emitError(error: RuntimeError): void {
  window.parent.postMessage(
    { type: 'TSX_RUNTIME_ERROR', error },
    '*'
  );
}
