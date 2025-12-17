/**
 * Recovery Manager — recuperação automática do preview
 *
 * Reage exclusivamente a eventos de erro vindos do runtimeGuard.
 * Nunca tenta "capturar" erro local via try/catch de srcdoc.
 */

import type { RuntimeError } from './runtimeGuard';

interface RecoveryState {
  lastGoodHtml: string | null;
  failCount: number;
  maxFails: number;
}

const state: RecoveryState = {
  lastGoodHtml: null,
  failCount: 0,
  maxFails: 3,
};

/* =========================================================
 * EXECUÇÃO NORMAL (sem try/catch falso)
 * ======================================================= */

export function renderWithRecovery(
  iframe: HTMLIFrameElement,
  html: string,
  callbacks: {
    onSuccess?: () => void;
  } = {}
): void {
  iframe.srcdoc = html;
  state.lastGoodHtml = html;
  state.failCount = 0;
  callbacks.onSuccess?.();
}

/* =========================================================
 * LISTENER DE ERRO (ligado ao runtimeGuard)
 * ======================================================= */

export function createRecoveryListener(
  iframe: HTMLIFrameElement,
  callbacks: {
    onError?: (error: RuntimeError) => void;
    onRollback?: () => void;
    onFatal?: (error: RuntimeError) => void;
  } = {}
): (event: MessageEvent) => void {
  return (event: MessageEvent) => {
    if (event.data?.type !== 'TSX_RUNTIME_ERROR') return;
    if (!event.data.error) return;

    const error = event.data.error as RuntimeError;
    state.failCount++;

    callbacks.onError?.(error);

    // Primeiro nível: tenta rollback imediato
    if (state.lastGoodHtml) {
      iframe.srcdoc = state.lastGoodHtml;
      callbacks.onRollback?.();
    }

    // Falhas repetidas: considera fatal
    if (state.failCount >= state.maxFails) {
      callbacks.onFatal?.({
        type: 'runtime',
        message: 'Falha repetida no preview. Reset recomendado.',
        stack: error.stack,
      });
    }
  };
}

/* =========================================================
 * CONTROLE MANUAL
 * ======================================================= */

export function resetRecovery(): void {
  state.lastGoodHtml = null;
  state.failCount = 0;
}

export function hasValidFallback(): boolean {
  return state.lastGoodHtml !== null;
}

export function forceRollback(iframe: HTMLIFrameElement): boolean {
  if (!state.lastGoodHtml) return false;
  iframe.srcdoc = state.lastGoodHtml;
  return true;
}

export function setMaxFails(max: number): void {
  state.maxFails = max;
}
