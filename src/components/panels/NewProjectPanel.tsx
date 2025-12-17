import React, { useState } from 'react';
import { Plus, AlertTriangle } from 'lucide-react';

interface NewProjectPanelProps {
  onCreateNew: () => void;
  hasUnsavedChanges?: boolean;
}

export default function NewProjectPanel({
  onCreateNew,
  hasUnsavedChanges = false,
}: NewProjectPanelProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleCreate = () => {
    if (hasUnsavedChanges && !showConfirm) {
      setShowConfirm(true);
      return;
    }
    onCreateNew();
    setShowConfirm(false);
  };

  return (
    <>
      {/* Content */}
      <div className="flex-1 p-4 flex flex-col">
        <div className="flex-1 flex flex-col justify-center">
          {/* Warning if unsaved */}
          {hasUnsavedChanges && !showConfirm && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-yellow-800 font-medium mb-1">
                  Atenção!
                </p>
                <p className="text-xs text-yellow-700">
                  Você tem alterações não salvas. Elas serão perdidas ao criar
                  um novo projeto.
                </p>
              </div>
            </div>
          )}

          {/* Confirmation */}
          {showConfirm ? (
            <div className="space-y-4">
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800 font-medium mb-2">
                  Tem certeza?
                </p>
                <p className="text-xs text-red-700">
                  Todas as alterações não salvas serão perdidas permanentemente.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleCreate}
                  className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition"
                >
                  Sim, criar novo
                </button>
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Info */}
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  Começar do Zero
                </h3>
                <p className="text-sm text-gray-600">
                  Crie um novo projeto limpo para começar a desenvolver sua
                  aplicação mobile.
                </p>
              </div>

              {/* Create button */}
              <button
                onClick={handleCreate}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-all shadow-lg hover:shadow-xl"
              >
                Criar Novo Projeto
              </button>

              {/* Tips */}
              <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-xs text-gray-600 font-medium mb-2">
                  💡 Dicas:
                </p>
                <ul className="text-xs text-gray-600 space-y-1 ml-4 list-disc">
                  <li>Use exemplos prontos para começar rapidamente</li>
                  <li>Salve seu código antes de criar um novo projeto</li>
                  <li>Use a IA para gerar código automaticamente</li>
                </ul>
              </div>
            </>
          )}
        </div>

        {/* Template suggestions */}
        {!showConfirm && (
          <div className="mt-auto pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500 text-center mb-2">
              Ou comece com um template:
            </p>
            <div className="flex gap-2">
              <button className="flex-1 px-3 py-2 text-xs bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition">
                Login
              </button>
              <button className="flex-1 px-3 py-2 text-xs bg-purple-50 text-purple-600 rounded hover:bg-purple-100 transition">
                Dashboard
              </button>
              <button className="flex-1 px-3 py-2 text-xs bg-green-50 text-green-600 rounded hover:bg-green-100 transition">
                Profile
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}