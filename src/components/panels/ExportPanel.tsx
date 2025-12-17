import React, { useState } from 'react';
import { Download, DownloadCloud, FileDown } from 'lucide-react';

interface ExportPanelProps {
  onExportFile: () => void;
  onExportProject: (projectName: string) => void;
  hasCode: boolean;
}

export default function ExportPanel({
  onExportFile,
  onExportProject,
  hasCode,
}: ExportPanelProps) {
  const [projectName, setProjectName] = useState('mobile-playground-project');
  const [isExporting, setIsExporting] = useState(false);

  const handleExportProject = async () => {
    setIsExporting(true);
    await onExportProject(projectName);
    setIsExporting(false);
  };

  return (
    <>
      {/* Content */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {!hasCode ? (
          <div className="p-6 text-center text-gray-500">
            <p className="mb-2">Nenhum código para exportar</p>
            <p className="text-sm">
              Escreva ou importe código primeiro
            </p>
          </div>
        ) : (
          <>
            {/* Export current file */}
            <button
              onClick={onExportFile}
              className="w-full p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all text-left group"
            >
              <Download className="w-6 h-6 text-gray-600 group-hover:text-blue-600 mb-2 transition-colors" />
              <p className="font-medium text-gray-800 mb-1">
                Arquivo Atual
              </p>
              <p className="text-sm text-gray-500">
                Baixar apenas o código do editor como App.tsx
              </p>
            </button>

            {/* Export complete project */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">
                Nome do projeto:
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="nome-do-projeto"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              onClick={handleExportProject}
              disabled={isExporting || !projectName.trim()}
              className="w-full p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all text-left group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <DownloadCloud className="w-6 h-6 text-gray-600 group-hover:text-blue-600 mb-2 transition-colors" />
              <p className="font-medium text-gray-800 mb-1">
                Projeto Completo
              </p>
              <p className="text-sm text-gray-500">
                Baixar ZIP pronto para rodar com Vite + React
              </p>
            </button>

            {isExporting && (
              <div className="flex items-center justify-center py-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-sm text-gray-600">
                  Exportando...
                </span>
              </div>
            )}

            {/* Info section */}
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800 font-medium mb-2">
                📦 O projeto incluirá:
              </p>
              <ul className="text-xs text-green-700 space-y-1 ml-4 list-disc">
                <li>Seu código React/TypeScript</li>
                <li>package.json configurado</li>
                <li>Vite para desenvolvimento</li>
                <li>Tailwind CSS integrado</li>
                <li>Pronto para npm install & npm run dev</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </>
  );
}