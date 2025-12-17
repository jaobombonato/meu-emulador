import React from 'react';
import { Terminal, Trash2, Play } from 'lucide-react';
import CodeEditor from '../CodeEditor';

interface EditorPanelProps {
  code: string;
  onCodeChange: (code: string) => void;
  onCompile: () => void;
  onClear: () => void;
  error?: string;
  showConsole: boolean;
  onToggleConsole: () => void;
  consoleOutput: string[];
  examples: Array<{ name: string; code: string }>;
  onLoadExample: (example: { name: string; code: string }) => void;
}

export default function EditorPanel({
  code,
  onCodeChange,
  onCompile,
  onClear,
  error,
  showConsole,
  onToggleConsole,
  consoleOutput,
  examples,
  onLoadExample,
}: EditorPanelProps) {
  return (
    <>
      {/* Header */}
      {/* Header */}
      <div className="h-12 border-b border-gray-200 flex items-center justify-end px-4 bg-white">
        <div className="flex gap-2">
          <button
            onClick={onToggleConsole}
            className={`p-2 rounded transition-colors ${
              showConsole
                ? 'bg-blue-100 text-blue-600'
                : 'hover:bg-gray-100 text-gray-600'
            }`}
            title="Console"
          >
            <Terminal className="w-4 h-4" />
          </button>
          <button
            onClick={onClear}
            className="p-2 hover:bg-gray-100 rounded transition-colors text-gray-600"
            title="Limpar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            onClick={onCompile}
            className="p-2 hover:bg-blue-100 rounded bg-blue-50 text-blue-600 transition-colors"
            title="Compilar (Ctrl+S)"
          >
            <Play className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Examples selector - REMOVED */ }


        {/* Code editor */}
        <div className="flex-1 overflow-hidden">
          <CodeEditor value={code} onChange={onCodeChange} />
        </div>

        {/* Console */}
        {showConsole && (
          <div className="h-40 border-t border-gray-200 bg-gray-900 text-green-400 font-mono text-xs p-2 overflow-auto">
            {consoleOutput.length === 0 ? (
              <div className="text-gray-500 italic">
                Console vazio. Use console.log() no seu código.
              </div>
            ) : (
              consoleOutput.map((log, i) => (
                <div key={i} className="py-1">
                  <span className="text-gray-500">&gt; </span>
                  {log}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Error display */}
      {error && (
        <div className="p-3 bg-red-50 border-t border-red-200 text-red-600 text-sm">
          <div className="flex items-start gap-2">
            <span className="font-bold">⚠️</span>
            <div className="flex-1">
              <p className="font-semibold mb-1">Erro de compilação:</p>
              <p className="text-xs font-mono">{error}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}