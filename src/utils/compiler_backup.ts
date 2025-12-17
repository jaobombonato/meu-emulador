import * as Babel from '@babel/standalone';

export interface CompileResult {
  html: string;
  error?: string;
}

export function compileCode(tsxCode: string): CompileResult {
  try {
    if (!tsxCode.trim()) {
      return { html: '', error: 'Código vazio' };
    }

    // Detecta se o código já tem import EXPLÍCITO do React (não apenas hooks)
    // Padrões válidos: 
    //   - import React from 'react'
    //   - import React, { useState } from 'react'
    //   - import * as React from 'react'
    const hasReactImport = /import\s+React[\s,]/i.test(tsxCode) || 
                           /import\s+\*\s+as\s+React\s+from/i.test(tsxCode);
    
    // Detecta se ReactDOM já está importado
    const hasReactDOMImport = /import\s+.*\bReactDOM\b\s+from\s+['"]react-dom/i.test(tsxCode);

    // Se não tem import React explícito, adiciona no início do código
    let codeToCompile = tsxCode;
    if (!hasReactImport) {
      // Adiciona import React no início para que JSX funcione
      codeToCompile = `import React, { useState, useEffect, useRef, useCallback, useMemo, useContext, useReducer, createContext } from 'react';\n${tsxCode}`;
    }

    // Replace external imports with CDN links (esm.sh)
    let finalCode = codeToCompile.replace(
      /from\s+['"]([^.'"][^'"]*)['"];?/g,
      (_m, pkg) => `from "https://esm.sh/${pkg}"`
    );

    // Compile with Babel
    const compiled = Babel.transform(finalCode, {
      presets: [
        ['typescript', { allExtensions: true, isTSX: true }],
        'react'
      ],
      filename: 'App.tsx',
    }).code;

    // Generate HTML - compatível com qualquer código
    const html = `
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            body { 
              margin: 0; 
              padding: 0; 
              overflow: auto;
              font-family: system-ui, -apple-system, sans-serif;
            }
            * {
              box-sizing: border-box;
            }
          </style>
        </head>
        <body>
          <div id="root"></div>
          <script type="module">
            ${!hasReactDOMImport ? 'import * as ReactDOM from "https://esm.sh/react-dom/client";' : ''}
            
            // Console interceptor
            const originalLog = console.log;
            const originalError = console.error;
            const originalWarn = console.warn;
            
            console.log = (...args) => {
              window.parent.postMessage({ type: 'console', level: 'log', data: args }, '*');
              originalLog(...args);
            };
            
            console.error = (...args) => {
              window.parent.postMessage({ type: 'console', level: 'error', data: args }, '*');
              originalError(...args);
            };
            
            console.warn = (...args) => {
              window.parent.postMessage({ type: 'console', level: 'warn', data: args }, '*');
              originalWarn(...args);
            };
            
            // Error boundary
            window.addEventListener('error', (e) => {
              window.parent.postMessage({ 
                type: 'console', 
                level: 'error', 
                data: [e.message] 
              }, '*');
            });
            
            ${compiled ? compiled.replace('export default', 'const InnerApp =') : ''}
            
            const root = ReactDOM.createRoot(document.getElementById('root'));
            root.render(React.createElement(InnerApp));
          </script>
        </body>
      </html>
    `;

    return { html };
  } catch (err: any) {
    console.error('Compilation error:', err);
    return { 
      html: '', 
      error: err?.message || 'Erro desconhecido ao compilar' 
    };
  }
}

export function normalizePath(base: string, relative: string): string {
  if (relative.startsWith('.')) {
    const baseParts = base.split('/').slice(0, -1);
    const relParts = relative.split('/');
    const stack: string[] = [];
    
    for (const part of [...baseParts, ...relParts]) {
      if (part === '.' || part === '') continue;
      if (part === '..') stack.pop();
      else stack.push(part);
    }
    
    return stack.join('/');
  }
  return relative;
}

export function resolveDependencies(
  filename: string,
  files: Record<string, string>,
  visited = new Set<string>()
): string {
  if (visited.has(filename)) return '';
  visited.add(filename);

  let content = files[filename];
  if (!content) return '';

  const importRegex = /import\s+(?:[\s\S]+?)\s+from\s+['"](.+?)['"];?/g;
  let match: RegExpExecArray | null;

  while ((match = importRegex.exec(content))) {
    const importPath = match[0];
    if (!importPath.startsWith('.')) continue;

    const candidates = [
      `${importPath}.tsx`,
      `${importPath}.ts`,
      `${importPath}/index.tsx`,
      `${importPath}/index.ts`,
      importPath,
    ].map((p) => normalizePath(filename, p));

    const resolved = candidates.find((p) => files[p]);
    if (resolved) {
      const depResolved = resolveDependencies(resolved, files, visited);
      content = content.replace(
        match[0],
        `\n// [inlined: ${resolved}]\n${depResolved}\n`
      );
    }
  }
  
  return content;
}