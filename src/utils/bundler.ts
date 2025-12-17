import * as Babel from '@babel/standalone';
import { VirtualFileSystem } from './vfs';

export const IMPORT_MAP = {
  'react': 'https://esm.sh/react@18',
  'react-dom': 'https://esm.sh/react-dom@18',
  'react-dom/client': 'https://esm.sh/react-dom@18/client',
  'lucide-react': 'https://esm.sh/lucide-react',
  'react-hot-toast': 'https://esm.sh/react-hot-toast',
  'sonner': 'https://esm.sh/sonner',
  'framer-motion': 'https://esm.sh/framer-motion',
  'tailwindcss': 'https://cdn.tailwindcss.com'
}

export class Bundler {
  constructor(protected vfs: VirtualFileSystem) {}

  // Método base bundle (pode ser usado para extensões futuras)
  async bundle(entryPoint: string): Promise<{ code: string, error?: string }> {
     // A lógica principal está no RecursiveBundler abaixo, 
     // mas mantemos a estrutura da classe base para compatibilidade.
     return { code: '' }; 
  }

  protected normalizePathToVFS(path: string): string {
     return path.startsWith('/') ? path : '/' + path;
  }

  protected resolvePath(from: string, to: string): string {
    // Remove barra inicial e pega o diretório do arquivo atual
    const fromParts = from.split('/').filter(Boolean).slice(0, -1)
    const toParts = to.split('/').filter(Boolean)

    for (const part of toParts) {
      if (part === '..') fromParts.pop()
      else if (part !== '.') fromParts.push(part)
    }

    // Sempre começa com / e evita barras duplas
    let resolved = '/' + fromParts.join('/')
    
    // Tenta encontrar o arquivo com extensões comuns se não tiver
    if (!resolved.match(/\.(tsx?|jsx?)$/)) {
      for (const ext of ['.tsx', '.ts', '.jsx', '.js']) {
        if (this.vfs.exists(resolved + ext)) {
          resolved += ext
          break
        }
      }
    }

    return resolved
  }

  protected transpile(code: string, filename: string): string {
    try {
      const result = Babel.transform(code, {
        filename,
        presets: [
          // 'classic' runtime é importante aqui porque nós controlamos o React.createElement manualmente no bootloader
          ['react', { runtime: 'classic' }], 
          ['typescript', { isTSX: true, allExtensions: true }]
        ],
        plugins: [
            'transform-modules-commonjs' // Transforma import/export em require/module.exports
        ]
      })
      return result.code || ''
    } catch (err: any) {
      console.error('Transpile error:', err)
      throw err;
    }
  }
}

export class RecursiveBundler extends Bundler {
     async bundle(entryPoint: string): Promise<{ code: string, error?: string }> {
        const processed = new Set<string>()
        const modules: string[] = []
        // Normaliza o caminho de entrada
        const entryPathNormalized = this.normalizePathToVFS(entryPoint);
        const queue: string[] = [entryPathNormalized];

        try {
            while(queue.length > 0) {
                const currentPath = queue.shift()!;
                if(processed.has(currentPath)) continue;
                processed.add(currentPath);

                let content = this.vfs.readFile(currentPath);
                
                // Se não achou direto, tenta extensões (caso o usuário importe './App' sem o .tsx)
                if(!content) {
                     let found = false;
                     for(const ext of ['.tsx','.ts','.js','.jsx']) {
                         // Evita adicionar extensão se já tiver
                         if (currentPath.endsWith(ext)) continue;

                         const tryPath = currentPath + ext;
                         const fileContent = this.vfs.readFile(tryPath);
                         if(fileContent) {
                            content = fileContent;
                            // Importante: Se achamos o arquivo com outra extensão, precisamos processar as dependências dele
                            // Mas o ID do módulo deve bater com o que foi solicitado no require().
                            // Para simplificar neste MVP, assumimos que o resolvePath fez o trabalho.
                             found = true;
                             break;
                        }
                     }
                     if(!found) {
                        console.warn(`File not found: ${currentPath} (skipping)`);
                        continue; // Pula se não achar, para não quebrar o bundle inteiro
                     }
                }

                if (!content) continue;

                const importRegex = /import\s+(?:(?:\{[^}]+\}|(?:\*\s+as\s+\w+)|(?:\w+))\s+from\s+)?['"]([^'"]+)['"]/g
                
                // 1. Reescreve imports para caminhos absolutos do VFS e alimenta a fila
                const rewritten = content.replace(importRegex, (fullMatch, source) => {
                     if(source.startsWith('.')) {
                         const resolved = this.resolvePath(currentPath, source);
                         if(!processed.has(resolved)) queue.push(resolved);
                         return fullMatch.replace(source, resolved); 
                     }
                     return fullMatch;
                });

                // 2. Transpila para CommonJS
                const transpiled = this.transpile(rewritten, currentPath);
                
                // 3. Encapsula no formato de módulo
                 modules.push(`
// Module: ${currentPath}
window.__modules__['${currentPath}'] = function(require, module, exports) {
  try {
    ${transpiled}
  } catch(e) { console.error('Error executing module ${currentPath}', e); throw e; }
};
`);
            }

            // O Bootloader é a parte que inicializa tudo.
            // A CORREÇÃO CRÍTICA ESTÁ AQUI: window.React = React
            const bundledCode = `
window.__modules__ = {};
window.process = { env: { NODE_ENV: 'development' } };

// --- 1. Definição dos Módulos ---
${modules.join('\n')}

// --- 2. Custom Require Implementation ---
// NOTE: External libs should be loaded via UMD script in the parent HTML
function customRequire(id) {
    // External Libs Mapping (dependem de scripts UMD carregados no HTML)
    if (id === 'react') return window.React;
    if (id === 'react-dom') return window.ReactDOM;
    if (id === 'react-dom/client') return window.ReactDOM; // React 18 compat
    if (id === 'sonner') return window.sonner;
    if (id === 'lucide-react') return window.lucideReact || {}; // Fallback vazio se não carregado
    if (id === 'framer-motion') return window.Motion || {}; // Fallback vazio se não carregado
    
    // Módulos Internos (arquivos do usuário)
    if (window.__modules__[id]) {
        // Se já foi exportado (cache), retorna
        if (window.__modules__[id].exports) {
            return window.__modules__[id].exports;
        }
        
        // Se não, executa
        const module = { exports: {} };
        // A função do módulo espera (require, module, exports)
        window.__modules__[id](customRequire, module, module.exports);
        
        // Salva cache
        window.__modules__[id].exports = module.exports;
        return module.exports;
    }
    
    console.warn('Module not found:', id);
    return {}; // Retorna vazio para não quebrar totalmente
}

// --- 3. Inicialização (Bootloader) ---
// --- 3. Inicialização (Bootloader) ---
// Assume que React/ReactDOM já foram carregados via UMD no <head>
(function() {
    console.log('[BOOT] Iniciando bootloader...');
    
    if (!window.React || !window.ReactDOM) {
        console.error('[BOOT] Erro CRÍTICO: React ou ReactDOM não encontrados no window!');
        document.body.innerHTML = '<div style="color:red; p:20px">ERRO CRÍTICO: React/ReactDOM não carregados.</div>';
        return;
    }

    const entryId = '${entryPathNormalized}';
    console.log('[BOOT] Entry Point:', entryId);
    
    const rootEl = document.getElementById('root');
    if (!rootEl) {
         console.error('[BOOT] Elemento #root não encontrado');
         return;
    }

    try {
        console.log('[BOOT] Requerendo entry point...');
        const entryExports = customRequire(entryId);
        console.log('[BOOT] Entry exports:', entryExports);
        
        const EntryComp = entryExports.default || entryExports;
        
        if (EntryComp) {
            console.log('[BOOT] Montando React Root...');
            const root = window.ReactDOM.createRoot(rootEl);
            root.render(window.React.createElement(EntryComp));
            console.log('[BOOT] Render inicializado.');
        } else {
            console.error('[BOOT] Sem componente para renderizar');
            rootEl.innerHTML = '<div style="color:red; padding:20px;">Erro: O arquivo App.tsx não exportou um componente padrão.</div>';
        }
    } catch(e) {
        console.error('[BOOT] Exceção fatal:', e);
        // Envia mensagem de erro para o pai (catched pelo runtimeGuard mas garantindo aqui)
        window.parent.postMessage({ 
            type: 'TSX_RUNTIME_ERROR', 
            error: {
                type: 'runtime',
                message: e.message,
                stack: e.stack
            }
        }, '*');
        rootEl.innerHTML = '<div style="color:red; padding:20px;"><h3>Erro ao iniciar aplicação:</h3><pre>' + e.message + '</pre></div>';
    }
})();
      `.trim();
            return { code: bundledCode };

        } catch(e: any) {
            return { code: '', error: e.message };
        }
     }
}