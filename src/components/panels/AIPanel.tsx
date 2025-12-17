import React, { useState } from 'react';
import { Sparkles, Send, AlertCircle } from 'lucide-react';

interface AIProvider {
  id: string;
  name: string;
  icon: string;
}

interface AIPanelProps {
  providers: AIProvider[];
  selectedProvider: AIProvider;
  onProviderChange: (provider: AIProvider) => void;
  onGenerate: (prompt: string, provider: AIProvider) => Promise<void>;
}

export default function AIPanel({
  providers,
  selectedProvider,
  onProviderChange,
  onGenerate,
}: AIPanelProps) {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Digite uma descrição do que você quer criar');
      return;
    }

    setError('');
    setIsGenerating(true);

    try {
      await onGenerate(prompt, selectedProvider);
      setPrompt(''); // Clear on success
    } catch (err: any) {
      setError(err.message || 'Erro ao gerar código');
    } finally {
      setIsGenerating(false);
    }
  };

  const promptExamples = [
    'Criar uma tela de login moderna com gradiente',
    'Dashboard com gráficos e estatísticas',
    'Perfil de usuário com foto e informações',
    'Lista de tarefas com opção de marcar como concluída',
    'Carrinho de compras com produtos',
  ];

  return (
    <>
      {/* Content */}
      <div className="flex-1 flex flex-col p-4 overflow-y-auto">
        {/* Provider selector */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Provedor de IA:
          </label>
          <select
            value={selectedProvider.id}
            onChange={(e) => {
              const provider = providers.find((p) => p.id === e.target.value);
              if (provider) onProviderChange(provider);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            {providers.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.icon} {provider.name}
              </option>
            ))}
          </select>
        </div>

        {/* Prompt examples */}
        <div className="mb-4">
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Exemplos rápidos:
          </label>
          <div className="space-y-2">
            {promptExamples.map((example, i) => (
              <button
                key={i}
                onClick={() => setPrompt(example)}
                className="w-full text-left px-3 py-2 text-sm bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-purple-700"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt textarea */}
        <div className="flex-1 flex flex-col mb-4">
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Descreva o que você quer criar:
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ex: Criar uma tela de cadastro com nome, email e senha, com validação e design moderno..."
            className="flex-1 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
            disabled={isGenerating}
          />
        </div>

        {/* Error display */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Generate button */}
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !prompt.trim()}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
              <span>Gerando...</span>
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              <span>Gerar Código</span>
            </>
          )}
        </button>

        {/* Info section */}
        <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <p className="text-xs text-purple-800 font-medium mb-2">
            💡 Dicas para melhores resultados:
          </p>
          <ul className="text-xs text-purple-700 space-y-1 ml-4 list-disc">
            <li>Seja específico sobre o design e funcionalidades</li>
            <li>Mencione cores, layouts ou estilos desejados</li>
            <li>Descreva interações e comportamentos</li>
          </ul>
        </div>

        {/* Note */}
        <p className="mt-4 text-xs text-gray-500 text-center">
          ⚠️ Esta funcionalidade requer API key configurada
        </p>
      </div>
    </>
  );
}