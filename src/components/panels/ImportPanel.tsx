import React, { useRef } from 'react';
import { FileCode, FolderArchive, Upload } from 'lucide-react';

interface ImportPanelProps {
  onFileImport: (file: File) => void;
  onZipImport: (file: File) => void;
  isLoading?: boolean;
}

export default function ImportPanel({
  onFileImport,
  onZipImport,
  isLoading = false,
}: ImportPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileImport(file);
    e.target.value = ''; // Reset input
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onZipImport(file);
    e.target.value = ''; // Reset input
  };

  return (
    <>
      {/* Content */}
      <div className="flex-1 p-4 space-y-3 overflow-y-auto">
        {/* Single file import */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <FileCode className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2 transition-colors" />
          <p className="font-medium text-gray-800 mb-1">Arquivo TSX</p>
          <p className="text-sm text-gray-500">
            Importar um único arquivo .tsx ou .ts
          </p>
        </button>

        {/* ZIP import */}
        <button
          onClick={() => zipInputRef.current?.click()}
          disabled={isLoading}
          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          <FolderArchive className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2 transition-colors" />
          <p className="font-medium text-gray-800 mb-1">Arquivo ZIP</p>
          <p className="text-sm text-gray-500">
            Importar projeto completo com múltiplos arquivos
          </p>
        </button>

        {/* Info section */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800 font-medium mb-2">
            💡 Formatos suportados:
          </p>
          <ul className="text-xs text-blue-700 space-y-1 ml-4 list-disc">
            <li>.tsx, .ts (TypeScript/React)</li>
            <li>.zip (Projeto com múltiplos arquivos)</li>
          </ul>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        )}
      </div>

      {/* Hidden inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".tsx,.ts"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={zipInputRef}
        type="file"
        accept=".zip"
        onChange={handleZipChange}
        className="hidden"
      />
    </>
  );
}