import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { 
  Code2, 
  ArrowLeft, 
  Terminal, 
  Search, 
  Settings, 
  Play, 
  GitBranch,
  MoreHorizontal,
  X as CloseIcon,
  RotateCcw,
  AlertTriangle
} from 'lucide-react';

import CodeEditor from '../components/CodeEditor';
import FileExplorer from '../components/FileExplorer';
import { vfs } from '../utils/vfs';
import { RecursiveBundler } from '../utils/bundler';
import { getGuardScriptCode, type RuntimeError } from '../utils/runtimeGuard';
import { createRecoveryListener, resetRecovery } from '../utils/recoveryManager';

interface ProModeProps {
  onSwitchMode: () => void;
}

const getLanguageFromExt = (path: string) => {
  if (path.endsWith('.css')) return 'css';
  if (path.endsWith('.json')) return 'json';
  if (path.endsWith('.js') || path.endsWith('.jsx')) return 'javascript';
  return 'typescript';
};

export default function ProMode({ onSwitchMode }: ProModeProps) {
  const [activeFile, setActiveFile] = useState('/App.tsx');
  const [openFiles, setOpenFiles] = useState<string[]>(['/App.tsx']);
  const [code, setCode] = useState('');
  const [showTerminal, setShowTerminal] = useState(true);
  const [logs, setLogs] = useState<string[]>([]);
  const [previewHtml, setPreviewHtml] = useState('');
  const [refreshFileExplorer, setRefreshFileExplorer] = useState(0);
  const [runtimeError, setRuntimeError] = useState<RuntimeError | null>(null);

  const bundler = new RecursiveBundler(vfs);

  /** 🔒 Circuit breaker */
  const compileIdRef = useRef(0);
  const recoveryUsedRef = useRef(false);

  /* =========================
   * Restore example
   * ======================= */
  const handleRestoreExample = () => {
    if (!confirm('Isso irá restaurar os arquivos de exemplo padrão. Deseja continuar?')) return;

    vfs.writeFile('/App.tsx', `import React, { useState } from 'react';
import { Button } from './components/Button';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="p-4 flex flex-col items-center gap-4">
      <h1 className="text-2xl font-bold">Hello World</h1>
      <p>Count: {count}</p>
      <Button onClick={() => setCount(c => c + 1)}>Increment</Button>
    </div>
  );
}`);
    vfs.writeFile('/components/Button.tsx', `import React from 'react';

export function Button({ children, onClick }: any) {
  return (
    <button 
      onClick={onClick}
      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
    >
      {children}
    </button>
  );
}`);

    setRefreshFileExplorer(n => n + 1);
    setActiveFile('/App.tsx');
    setOpenFiles(['/App.tsx']);
    setCode(vfs.readFile('/App.tsx') || '');
    toast.success('Exemplo padrão restaurado!');
  };

  /* =========================
   * Load file
   * ======================= */
  useEffect(() => {
    if (!vfs.exists(activeFile)) return;
    setCode(vfs.readFile(activeFile) || '');
  }, [activeFile, refreshFileExplorer]);

  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    vfs.writeFile(activeFile, newCode);
  };

  /* =========================
   * Runtime + Recovery listener
   * ======================= */
  useEffect(() => {
    const recoveryListener = createRecoveryListener(
      {
        onError(error) {
  // ✅ Se já renderizou alguma vez, NÃO faz recovery
  if (hasRenderedOnceRef.current) {
    setRuntimeError(error);
    setLogs(prev => [
      ...prev,
      `[RUNTIME] Erro após render: ${error.message}`,
    ]);
    return;
  }

  // ⬇️ Só entra aqui se falhou ANTES de renderizar algo
  if (recoveryUsedRef.current) return;

  recoveryUsedRef.current = true;
  setRuntimeError(error);

  setLogs(prev => [
    ...prev,
    `[RECOVERY] Rollback aplicado após erro crítico: ${error.message}`,
  ]);
},
      }
    );

    const handler = (e: MessageEvent) => {
      if (e.data?.type === 'TSX_CONSOLE') {
        const ts = new Date().toLocaleTimeString();
        setLogs(prev => [...prev, `[${ts}] [${e.data.level}] ${e.data.data.join(' ')}`]);
      }
      if (e.data?.type === 'TSX_RUNTIME_ERROR' && e.data.error) {
        setRuntimeError(e.data.error);
      }
    };

    window.addEventListener('message', handler);
    window.addEventListener('message', recoveryListener);

    return () => {
      window.removeEventListener('message', handler);
      window.removeEventListener('message', recoveryListener);
    };
  }, []);

  /* =========================
   * Compile
   * ======================= */
  const handleCompile = async () => {
    compileIdRef.current++;
    recoveryUsedRef.current = false;
    resetRecovery();

    setLogs([]);
    setRuntimeError(null);
    toast.info('Compilando...');

    const entryPoint = '/App.tsx';
    if (!vfs.exists(entryPoint)) {
      toast.error('Erro: /App.tsx não encontrado.');
      return;
    }

    const result = await bundler.bundle(entryPoint);
    if (result.error) {
      setLogs(prev => [...prev, `[ERRO] ${result.error}`]);
      toast.error('Erro de compilação.');
      return;
    }

    const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <script src="https://cdn.tailwindcss.com"></script>

    <!-- React 18 UMD via jsDelivr -->
    <script crossorigin src="https://cdn.jsdelivr.net/npm/react@18/umd/react.development.js"></script>
    <script crossorigin src="https://cdn.jsdelivr.net/npm/react-dom@18/umd/react-dom.development.js"></script>

    <style>body { margin: 0; font-family: system-ui; }</style>
  </head>
  <body>
    <div id="root"></div>
    <script>${getGuardScriptCode()}</script>
    <script>${result.code}</script>
  </body>
</html>
`;

    setPreviewHtml(html);
    setLogs(prev => [...prev, '[SYSTEM] Compilação concluída com sucesso.']);
    toast.success('Compilação concluída.');
  };

  // User Actions
  const openFile = (path: string) => {
    if (!openFiles.includes(path)) {
        setOpenFiles([...openFiles, path]);
    }
    setActiveFile(path);
  };

  const closeFile = (path: string, e: React.MouseEvent) => {
      e.stopPropagation();
      const newOpen = openFiles.filter(f => f !== path);
      setOpenFiles(newOpen);
      if (activeFile === path && newOpen.length > 0) {
          setActiveFile(newOpen[newOpen.length - 1]);
      } else if (newOpen.length === 0) {
          setActiveFile('');
          setCode('');
      }
  };

  return (
    <div className="h-screen flex flex-col bg-[#09090b] text-white font-sans overflow-hidden">
      
      {/* Top Bar (Compacta estilo VS Code) */}
      <div className="h-10 bg-[#18181b] border-b border-[#27272a] flex items-center justify-between px-3 select-none">
        <div className="flex items-center gap-3">
           <div className="p-1 rounded bg-blue-600">
             <Code2 className="w-4 h-4 text-white" />
           </div>
           <span className="text-xs text-gray-400">TsX Studio IDE / {activeFile}</span>
        </div>
        <div className="flex items-center gap-2">
           <button 
             onClick={handleCompile}
             className="px-3 py-1 bg-green-700 hover:bg-green-600 text-white text-xs rounded flex items-center gap-2 transition"
           >
             <Play className="w-3 h-3" /> Rodar
           </button>
           <button 
             onClick={onSwitchMode}
             className="px-3 py-1 bg-[#27272a] hover:bg-[#3f3f46] text-gray-300 text-xs rounded flex items-center gap-2 transition"
           >
             <ArrowLeft className="w-3 h-3" /> Lite Mode
           </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Activity Bar (Esquerda) */}
        <div className="w-12 bg-[#18181b] border-r border-[#27272a] flex flex-col items-center py-4 gap-4">
           <div className="p-2 text-white bg-[#27272a] rounded cursor-pointer" title="Explorer"><Search className="w-6 h-6"/></div>
           <div className="p-2 text-gray-500 hover:text-white cursor-pointer"><Search className="w-6 h-6"/></div>
           <div className="p-2 text-gray-500 hover:text-white cursor-pointer"><GitBranch className="w-6 h-6"/></div>
           <div className="mt-auto p-2 text-gray-500 hover:text-white cursor-pointer"><Settings className="w-6 h-6"/></div>
        </div>

        {/* Sidebar (Explorer) */}
        <div className="w-60 bg-[#09090b] border-r border-[#27272a] flex flex-col">
           <FileExplorer 
             files={vfs.listFiles()} 
             activeFile={activeFile} 
             onFileSelect={openFile}
             onRefresh={() => setRefreshFileExplorer(n => n + 1)}
           />
           {/* Botão Restaurar Exemplo */}
           <div className="p-2 border-t border-[#27272a]">
             <button 
               onClick={handleRestoreExample}
               className="w-full px-3 py-2 bg-[#27272a] hover:bg-[#3f3f46] text-gray-300 text-xs rounded flex items-center justify-center gap-2 transition"
               title="Restaurar arquivos de exemplo padrão"
             >
               <RotateCcw className="w-3 h-3" /> Restaurar Exemplo
             </button>
           </div>
        </div>

        {/* Main Editor Area */}
        <div className="flex-1 flex flex-col relative bg-[#1e1e1e] min-w-0">
           {/* Tab Bar */}
           <div className="flex h-9 bg-[#09090b] border-b border-[#27272a] overflow-x-auto no-scrollbar">
              {openFiles.map(file => (
                  <div 
                    key={file}
                    onClick={() => setActiveFile(file)}
                    className={`
                        px-3 flex items-center h-full border-r border-[#27272a] text-sm min-w-[120px] max-w-[200px] justify-between cursor-pointer select-none
                        ${activeFile === file ? 'bg-[#1e1e1e] border-t-2 border-t-blue-500 text-white' : 'bg-[#121212] text-gray-500 hover:bg-[#18181b] border-t-2 border-t-transparent'}
                    `}
                  >
                     <span className="truncate mr-2">{file.split('/').pop()}</span>
                     <span onClick={(e) => closeFile(file, e)} className="text-gray-500 hover:text-white rounded p-0.5 hover:bg-gray-700">
                        <CloseIcon className="w-3 h-3"/>
                     </span>
                  </div>
              ))}
           </div>
           
           {/* Code Editor Container */}
           <div className="flex-1 relative min-h-0">
             {activeFile ? (
                 <CodeEditor 
                   key={`${activeFile}-${refreshFileExplorer}`} 
                   value={code} 
                   onChange={handleCodeChange} 
                   mode="pro" 
                   theme="vs-dark" 
                   fontSize={14} 
                   language={getLanguageFromExt(activeFile)}
                 />
             ) : (
                 <div className="flex h-full items-center justify-center text-gray-500">
                     Selecione ou crie um arquivo para começar
                 </div>
             )}
           </div>

           {/* Terminal / Console (Bottom Panel) */}
           {showTerminal && (
             <div className="h-48 bg-[#09090b] border-t border-[#27272a] flex flex-col">
               <div className="h-8 flex items-center px-4 gap-4 border-b border-[#27272a]">
                 <span className="text-xs uppercase text-white border-b border-white py-1">Console</span>
                 <span className="text-xs uppercase text-gray-500 cursor-pointer">Problems</span>
                 <span className="text-xs uppercase text-gray-500 cursor-pointer">Terminal</span>
                 <button onClick={() => setLogs([])} className="ml-auto text-xs text-gray-500 hover:text-white bg-[#27272a] px-2 rounded">Limpar</button>
                 <button onClick={() => setShowTerminal(false)} className="text-gray-500 hover:text-white"><MoreHorizontal className="w-4 h-4"/></button>
               </div>
               <div className="flex-1 p-2 font-mono text-xs overflow-auto text-gray-300">
                 {logs.length === 0 ? (
                    <span className="text-gray-600 italic">Sem logs...</span>
                 ) : (
                    logs.map((log, i) => (
                      <div key={i} className={`mb-1 ${log.includes('[ERRO]')?'text-red-400':''}`}>{log}</div>
                    ))
                 )}
               </div>
             </div>
           )}
        </div>

        {/* Preview Split (Direita) */}
        <div className="w-[400px] border-l border-[#27272a] bg-[#09090b] flex flex-col relative flex-shrink-0">
           <div className="h-9 bg-[#18181b] border-b border-[#27272a] flex items-center justify-between px-3">
              <span className="text-xs font-semibold text-gray-400">PREVIEW</span>
              <button 
                 onClick={handleCompile}
                 className="p-1 hover:bg-[#27272a] rounded text-gray-400" title="Recarregar"
              >
                 <Play className="w-3 h-3" />
              </button>
           </div>
           <div className="flex-1 bg-white relative">
              {/* Overlay de Erro */}
              {runtimeError && (
                <div className="absolute inset-0 z-10 bg-red-900/95 text-white p-6 overflow-auto">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                    <h3 className="font-bold text-lg">Erro de Execução</h3>
                  </div>
                  <div className="bg-red-950 rounded-lg p-4 mb-4">
                    <p className="font-mono text-sm text-red-200">{runtimeError.message}</p>
                  </div>
                  {runtimeError.source && (
                    <p className="text-xs text-red-300 mb-2">
                      <span className="font-semibold">Local:</span> {runtimeError.source}
                    </p>
                  )}
                  {runtimeError.stack && (
                    <details className="text-xs">
                      <summary className="cursor-pointer text-red-300 hover:text-white">Ver Stack Trace</summary>
                      <pre className="mt-2 p-2 bg-red-950 rounded overflow-auto text-red-200 text-[10px]">
                        {runtimeError.stack}
                      </pre>
                    </details>
                  )}
                  {/* Botão Fechar removido para evitar tela branca. O erro some ao compilar com sucesso. */}
                </div>
              )}
              {previewHtml ? (
                <iframe 
                  title="pro-preview" 
                  srcDoc={previewHtml} 
                  className="w-full h-full border-none" 
                  sandbox="allow-scripts allow-same-origin"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400 text-sm flex-col gap-2">
                    <Play className="w-8 h-8 opacity-20"/>
                    <span>Clique em Rodar para compilar</span>
                </div>
              )}
           </div>
        </div>

      </div>
      
      {/* Footer Status Bar */}
      <div className="h-6 bg-[#007acc] text-white flex items-center justify-between px-3 text-[11px] select-none">
         <div className="flex gap-4">
            <div className="flex items-center gap-1"><GitBranch className="w-3 h-3"/> main</div>
            <div>0 errors</div>
         </div>
         <div className="flex gap-4">
            <div>Ln 1, Col 1</div>
            <div>UTF-8</div>
            <div>{getLanguageFromExt(activeFile).toUpperCase()}</div>
            <div onClick={() => setShowTerminal(!showTerminal)} className="cursor-pointer hover:bg-white/20 px-1 rounded">
               <Terminal className="w-3 h-3 inline mr-1"/>
            </div>
         </div>
      </div>
    </div>
  );
}