import React, { useState, useEffect, useRef } from 'react';
import { Share2, Maximize2, X, Monitor } from 'lucide-react';
import { toast } from 'sonner';

// Components
import Sidebar, { LITE_SIDEBAR_ITEMS } from '../components/Sidebar';
import PhoneFrame from '../components/PhoneFrame';
import DeviceSelector from '../components/DeviceSelector';
import WelcomeModal from '../components/WelcomeModal';

// Panels
import EditorPanel from '../components/panels/EditorPanel';
import ImportPanel from '../components/panels/ImportPanel';
import ExportPanel from '../components/panels/ExportPanel';
import AIPanel from '../components/panels/AIPanel';
import NewProjectPanel from '../components/panels/NewProjectPanel';

// Utils
import { compileCode } from '../utils/compiler';
import { handleFileImport, handleZipImport, exportCode, exportProject } from '../utils/fileHandler';
import { DEVICES, AI_PROVIDERS, EXAMPLES } from '../utils/constants';

interface LiteModeProps {
  onSwitchMode: () => void;
}

export default function LiteMode({ onSwitchMode }: LiteModeProps) {
  // UI State
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  // Always show Modal on mount (per user request v8)
  const [showWelcome, setShowWelcome] = useState(true);

  // Editor State & Persistence
  const [code, setCode] = useState(() => {
    return localStorage.getItem('tsx_playground_code') || '';
  });
  
  // Save code to local storage
  useEffect(() => {
    localStorage.setItem('tsx_playground_code', code);
  }, [code]);

  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [showConsole, setShowConsole] = useState(false);
  const [consoleOutput, setConsoleOutput] = useState<string[]>([]);

  // Device State
  const [selectedDevice, setSelectedDevice] = useState(DEVICES[1]);
  const [customWidth, setCustomWidth] = useState(400);
  const [customHeight, setCustomHeight] = useState(800);

  // AI State
  const [selectedProvider, setSelectedProvider] = useState(AI_PROVIDERS[0]);
  const [isImporting, setIsImporting] = useState(false);

  const deviceWidth = selectedDevice.width || customWidth;
  const deviceHeight = selectedDevice.height || customHeight;

  // Scaling Logic
  const [scale, setScale] = useState(1);
  
  useEffect(() => {
    if (!previewRef.current) return;
    
    const updateScale = () => {
      const container = previewRef.current;
      if (!container) return;
      
      const margin = 40;
      const availableHeight = container.clientHeight - margin; 
      const availableWidth = container.clientWidth - margin;
      
      const isDesktop = selectedDevice.label === 'Desktop';
      const frameOverheadH = isDesktop ? 60 : 80; 
      const frameOverheadW = isDesktop ? 24 : 24; 

      const totalH = deviceHeight + frameOverheadH;
      const totalW = deviceWidth + frameOverheadW;

      const scaleH = availableHeight / totalH;
      const scaleW = availableWidth / totalW;
      
      const newScale = Math.min(scaleH, scaleW, 1);
      setScale(Math.max(newScale, 0.2)); 
    };

    const resizeObserver = new ResizeObserver(updateScale);
    resizeObserver.observe(previewRef.current);
    updateScale();
    return () => resizeObserver.disconnect();
  }, [deviceWidth, deviceHeight, activePanel, sidebarCollapsed, selectedDevice]);

  // React Import Logic
  const hasReactImport = (codeStr: string) => /import\s+React[\s,]/i.test(codeStr) || /import\s+\*\s+as\s+React\s+from/i.test(codeStr);
  const fixReactImport = (codeStr: string): string => {
    const match = /import\s*\{([^}]+)\}\s*from\s*['"]react['"];?/gi.exec(codeStr);
    if (match) {
      const combinedHooks = [...new Set([...match[1].split(','), ..."useState, useEffect, useRef, useCallback, useMemo, useContext".split(',')].map(h => h.trim()))].join(', ');
      return codeStr.replace(match[0], `import React, { ${combinedHooks} } from 'react';`);
    } else {
      return "import React, { useState, useEffect, useRef, useCallback, useMemo, useContext } from 'react';\n\n" + codeStr;
    }
  };

  // Auto-Compile
  useEffect(() => {
    if (!code.trim()) { setOutput(''); return; }
    let codeToCompile = code;
    if (!hasReactImport(code) && code.includes('export default')) codeToCompile = fixReactImport(code);
    const timer = setTimeout(() => {
      const result = compileCode(codeToCompile);
      setOutput(result.html);
      setError(result.error || '');
      // Silent error for auto-compile
    }, 700);
    return () => clearTimeout(timer);
  }, [code]);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === 'console') setConsoleOutput(prev => [...prev, `[${e.data.level}] ${e.data.data.join(' ')}`]);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  // Handlers
  const togglePanel = (panelId: string) => setActivePanel(activePanel === panelId ? null : panelId);
  const closeActivePanel = () => {
    setActivePanel(null);
    setSidebarCollapsed(true);
  };
  const handleClear = () => { 
      setCode(''); 
      setOutput(''); 
      setError(''); 
      setConsoleOutput([]);
      toast.info('Projeto limpo com sucesso.');
  };
  const handleCompile = () => {
    setConsoleOutput([]);
    let codeToCompile = code;
    if (!hasReactImport(code) && code.includes('export default')) codeToCompile = fixReactImport(code);
    const result = compileCode(codeToCompile);
    setOutput(result.html);
    setError(result.error || '');
    if (result.error) {
      toast.error('Erro de compilação! Verifique o console.');
    } else {
      toast.success('Compilado com sucesso!');
    }
  };
  const handleLoadExample = (ex: any) => { 
      setCode(ex.code); 
      setConsoleOutput([]);
      setActivePanel(null); // Close panel to show preview
      setSidebarCollapsed(true);
      setShowWelcome(false);
      toast.success(`Exemplo "${ex.name}" carregado!`);
  };
  const handleFileImportClick = async (file: File) => {
    try { 
      setIsImporting(true); 
      const c = await handleFileImport(file); 
      setCode(c); 
      setActivePanel('editor'); 
      toast.success('Arquivo importado com sucesso!');
    }
    catch (e) { toast.error('Erro ao importar arquivo.'); } 
    finally { setIsImporting(false); }
  };
  const handleZipImportClick = async (file: File) => {
    try { 
      setIsImporting(true); 
      const { cache, mainFile } = await handleZipImport(file); 
      if(mainFile){ 
        setCode(cache[mainFile]); 
        setActivePanel('editor'); 
        toast.success('Projeto ZIP importado com sucesso!');
      } else {
        toast.warning('ZIP importado, mas arquivo principal não encontrado.'); 
      }
    } 
    catch(e){ toast.error('Erro ao processar arquivo ZIP.'); } 
    finally { setIsImporting(false); }
  };
  const handleExportFile = () => {
    exportCode(code);
    toast.success('Arquivo baixado!');
  };

  const handleAIGenerate = async (p: string, pro: any) => {
    toast.info(`Gerando com ${pro.name} (Demo - Em breve)...`);
  };

  const renderPanelContent = () => {
    switch (activePanel) {
      case 'editor': return <EditorPanel code={code} onCodeChange={setCode} onCompile={handleCompile} onClear={handleClear} error={error} showConsole={showConsole} onToggleConsole={() => setShowConsole(!showConsole)} consoleOutput={consoleOutput} examples={EXAMPLES} onLoadExample={handleLoadExample} />;
      case 'import': return <ImportPanel onFileImport={handleFileImportClick} onZipImport={handleZipImportClick} isLoading={isImporting} />;
      case 'export': return <ExportPanel onExportFile={handleExportFile} onExportProject={(n) => exportProject(code, n)} hasCode={!!code.trim()} />;
      case 'ai': return <AIPanel providers={AI_PROVIDERS} selectedProvider={selectedProvider} onProviderChange={setSelectedProvider} onGenerate={handleAIGenerate} />;
      case 'new': return <NewProjectPanel onCreateNew={handleClear} hasUnsavedChanges={!!code.trim()} />;
      default: return null;
    }
  };

  return (
    <div className="h-screen w-screen bg-gray-100 overflow-hidden flex font-sans">
      <WelcomeModal 
         isOpen={showWelcome} 
         onClose={() => setShowWelcome(false)} 
         onSelectExample={handleLoadExample}
      />
      
      {/* 1. SIDEBAR */}
      <div className="flex-shrink-0 z-50 h-full bg-white shadow-xl">
         <Sidebar
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
            activePanel={activePanel}
            onPanelClick={togglePanel}
            items={LITE_SIDEBAR_ITEMS}
            onSwitchMode={onSwitchMode}
         />
      </div>

      {/* 2. PANEL */}
      <div 
        className="h-full bg-white border-r border-gray-200 shadow-xl transition-all duration-300 ease-in-out flex flex-col z-40 overflow-hidden"
        style={{ width: activePanel ? (sidebarCollapsed ? '500px' : '500px') : '0px', opacity: activePanel ? 1 : 0 }}
      >
         <div className="w-[500px] h-full flex flex-col">
            <div className="h-14 bg-gray-50 border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0">
               <h2 className="font-bold text-gray-800 text-lg">TsX Studio</h2>
               <button onClick={closeActivePanel} className="p-1 hover:bg-gray-200 rounded text-gray-500"><X className="w-5 h-5"/></button>
            </div>
            <div className="flex-1 overflow-hidden relative flex flex-col">
               {activePanel && renderPanelContent()}
            </div>
         </div>
      </div>

      {/* 3. PREVIEW AREA */}
      <div 
        ref={previewRef}
        className="flex-1 relative flex flex-col h-full bg-gray-200 overflow-hidden"
        onClick={(e) => {
          if(e.target === e.currentTarget) closeActivePanel();
        }}
      >
        {/* WATERMARK */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none overflow-hidden">
            <div className="transform -rotate-12 text-gray-900 font-extrabold text-[15vw] whitespace-nowrap">
                TsX Studio
            </div>
        </div>

        {/* CONTROLS - LEFT GROUP (Examples & Share) */}
        <div className="absolute top-4 left-4 z-30 flex items-center gap-3 bg-white/90 backdrop-blur shadow-lg border border-gray-200/50 p-2 rounded-xl transition-opacity hover:opacity-100 opacity-90">
             <button 
                className="p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition" 
                title="Compartilhar"
                onClick={() => toast.info('Compartilhamento em breve!')}
             >
               <Share2 className="w-5 h-5" />
             </button>
             <div className="h-6 w-px bg-gray-300" />
             
             {/* Example Selector */}
             <div className="relative group">
                <select 
                  className="appearance-none bg-transparent text-sm font-medium text-gray-600 outline-none cursor-pointer hover:text-blue-600 transition-colors pr-8 pl-2"
                  onChange={(e) => {
                      const ex = EXAMPLES.find(x => x.name === e.target.value);
                      if(ex) handleLoadExample(ex);
                      e.target.value = "";
                  }}
                  defaultValue=""
                >
                    <option value="" disabled hidden>Exemplos</option>
                    {EXAMPLES.map(ex => (
                      <option key={ex.name} value={ex.name}>{ex.name}</option>
                    ))}
                </select>
             </div>
        </div>

        {/* CONTROLS - RIGHT GROUP (Device & Fullscreen) */}
        <div className="absolute top-4 right-4 z-30 flex items-center gap-4 bg-white/90 backdrop-blur shadow-lg border border-gray-200/50 p-2 rounded-xl transition-opacity hover:opacity-100 opacity-90">
             <DeviceSelector
                devices={DEVICES}
                selectedDevice={selectedDevice}
                onDeviceChange={setSelectedDevice}
                customWidth={customWidth}
                customHeight={customHeight}
                onCustomWidthChange={setCustomWidth}
                onCustomHeightChange={setCustomHeight}
            />
             <div className="h-6 w-px bg-gray-300" />
             <button
                onClick={() => setIsFullscreen(true)}
                disabled={!output}
                className="p-2 text-gray-600 hover:bg-blue-50 hover:text-blue-600 rounded-lg transition disabled:opacity-50"
                title="Tela Cheia"
             >
                <Maximize2 className="w-5 h-5" />
             </button>
        </div>

        {/* PREVIEW CONTENT */}
        <div 
          className="flex-1 flex items-center justify-center overflow-hidden relative z-10" 
          onClick={() => closeActivePanel()} 
        >
           <div 
             className="transition-transform duration-300 ease-out origin-center"
             style={{ transform: `scale(${scale})` }}
             onClick={(e) => e.stopPropagation()} 
           >
              {output ? (
                selectedDevice.label === 'Desktop' ? (
                  <div className="relative mx-auto animate-fade-in-up">
                      <div className="bg-gray-800 rounded-t-xl p-2 flex items-center gap-2 w-full" style={{ width: deviceWidth }}>
                        <div className="flex gap-1.5 ml-1"> <div className="w-3 h-3 rounded-full bg-red-500" /> <div className="w-3 h-3 rounded-full bg-yellow-500" /> <div className="w-3 h-3 rounded-full bg-green-500" /> </div>
                        <div className="bg-gray-700/50 rounded flex-1 h-6 mx-4" />
                      </div>
                      <div className="bg-white shadow-2xl overflow-hidden border-x-4 border-b-4 border-gray-800 rounded-b-lg" style={{ width: deviceWidth, height: deviceHeight }}>
                        <iframe title="preview" srcDoc={output} className="w-full h-full border-none" sandbox="allow-scripts allow-same-origin" />
                      </div>
                  </div>
                ) : (
                  <div className="animate-fade-in-up">
                    <PhoneFrame width={deviceWidth} height={deviceHeight}>
                      <iframe title="preview" srcDoc={output} className="w-full h-full border-none" sandbox="allow-scripts allow-same-origin" />
                    </PhoneFrame>
                  </div>
                )
              ) : (
                <div onClick={() => setShowWelcome(true)} className="text-center text-gray-400 opacity-60 cursor-pointer hover:scale-105 transition-transform" style={{ transform: `scale(${1/scale})` }}>
                  <Monitor className="w-24 h-24 mx-auto mb-6 text-gray-300" />
                  <p className="text-3xl font-light mb-2">TsX Studio</p>
                  <p className="text-lg">Clique para abrir o Início</p>
                </div>
              )}
           </div>
        </div>
      </div>

      {/* FULLSCREEN MODAL */}
      {isFullscreen && output && (
        <div className="fixed inset-0 bg-black z-50 flex items-center justify-center overflow-hidden">
           <div className="absolute top-4 right-4 z-50">
              <button onClick={() => setIsFullscreen(false)} className="px-4 py-2 bg-white/20 backdrop-blur text-white rounded-full hover:bg-white/30 flex items-center gap-2">
                <X className="w-4 h-4" /> Sair
              </button>
           </div>
           <div className="w-full h-full flex items-center justify-center overflow-auto p-8">
              <div className="my-auto relative shadow-2xl animate-scale-in">
                {selectedDevice.label === 'Desktop' ? (
                     <iframe title="preview-fullscreen" srcDoc={output} style={{ width: deviceWidth, height: deviceHeight }} className="bg-white border-none" sandbox="allow-scripts allow-same-origin" />
                ) : (
                    <PhoneFrame width={deviceWidth} height={deviceHeight}>
                      <iframe title="preview-fullscreen" srcDoc={output} className="w-full h-full border-none" sandbox="allow-scripts allow-same-origin" />
                    </PhoneFrame>
                )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
}