import React from 'react';
import MonacoWrapper from './editor/MonacoWrapper';

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
  theme?: 'github' | 'monokai' | 'light' | 'vs-dark'; // Suporte híbrido
  fontSize?: number;
  readOnly?: boolean;
  language?: string;
  mode?: 'lite' | 'pro'; // Nova prop opcional
}

export default function CodeEditor({
  value,
  onChange,
  height = '100%',
  theme = 'github',
  fontSize = 14,
  readOnly = false,
  language = 'typescript',
  mode = 'lite' // Default para lite como solicitado
}: CodeEditorProps) {

  // Mapeia temas do Ace para Monaco
  const monacoTheme = (theme === 'monokai' || theme === 'vs-dark') ? 'vs-dark' : 'light';

  return (
    <MonacoWrapper
      value={value}
      onChange={onChange}
      height={height}
      theme={monacoTheme}
      fontSize={fontSize}
      readOnly={readOnly}
      mode={mode}
      language={language}
    />
  );
}