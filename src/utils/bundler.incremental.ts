/**
 * Bundler Incremental — cache consciente de contexto
 *
 * Este módulo NÃO tenta ser Vite.
 * Ele apenas evita recompilar código idêntico
 * dentro do mesmo contexto de build.
 */

export type BuildContext = string;

type CacheEntry = {
  hash: string;
  output: string;
  timestamp: number;
  context: BuildContext;
};

const cache = new Map<string, CacheEntry>();

let stats = {
  hits: 0,
  misses: 0,
};

/* =========================================================
 * API PRINCIPAL (async)
 * ======================================================= */

export async function bundleIncremental(
  filePath: string,
  code: string,
  context: BuildContext,
  compile: (code: string) => Promise<string> | string
): Promise<string> {
  const key = buildKey(filePath, context);
  const hash = simpleHash(code);
  const cached = cache.get(key);

  if (cached && cached.hash === hash) {
    stats.hits++;
    return cached.output;
  }

  stats.misses++;
  const output = await compile(code);

  cache.set(key, {
    hash,
    output,
    timestamp: Date.now(),
    context,
  });

  return output;
}

/* =========================================================
 * API SYNC
 * ======================================================= */

export function bundleIncrementalSync(
  filePath: string,
  code: string,
  context: BuildContext,
  compile: (code: string) => string
): string {
  const key = buildKey(filePath, context);
  const hash = simpleHash(code);
  const cached = cache.get(key);

  if (cached && cached.hash === hash) {
    stats.hits++;
    return cached.output;
  }

  stats.misses++;
  const output = compile(code);

  cache.set(key, {
    hash,
    output,
    timestamp: Date.now(),
    context,
  });

  return output;
}

/* =========================================================
 * CONTROLE DE CACHE
 * ======================================================= */

export function invalidateFile(
  filePath: string,
  context?: BuildContext
): void {
  for (const key of cache.keys()) {
    if (
      key.startsWith(filePath + '|') &&
      (!context || key.endsWith('|' + context))
    ) {
      cache.delete(key);
    }
  }
}

export function clearCache(): void {
  cache.clear();
  stats = { hits: 0, misses: 0 };
}

export function getCacheStats(): {
  hits: number;
  misses: number;
  size: number;
  hitRate: string;
} {
  const total = stats.hits + stats.misses;
  return {
    ...stats,
    size: cache.size,
    hitRate: total
      ? ((stats.hits / total) * 100).toFixed(1) + '%'
      : '0%',
  };
}

/* =========================================================
 * UTILIDADES
 * ======================================================= */

function buildKey(filePath: string, context: BuildContext): string {
  return `${filePath}|${context}`;
}

function simpleHash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

export { simpleHash };
