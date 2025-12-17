import React, { useRef } from 'react';
import Editor, { OnMount, loader } from '@monaco-editor/react';

// Configura o caminho dos workers do Monaco se necessário
// loader.config({ paths: { vs: '...' } }); // Deixar padrão por enquanto

interface MonacoWrapperProps {
  value: string;
  onChange: (value: string) => void;
  height?: string;
  language?: string;
  theme?: 'light' | 'vs-dark'; // Mapeando github->light, monokai->vs-dark
  fontSize?: number;
  readOnly?: boolean;
  mode?: 'lite' | 'pro';
}

export default function MonacoWrapper({
  value,
  onChange,
  height = '100%',
  language = 'typescript',
  theme = 'light',
  fontSize = 14,
  readOnly = false,
  mode = 'lite'
}: MonacoWrapperProps) {
  
  const editorRef = useRef<any>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Configurações TypeScript
    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ES2015,
      allowNonTsExtensions: true,
      moduleResolution: monaco.languages.typescript.ModuleResolutionKind.NodeJs,
      module: monaco.languages.typescript.ModuleKind.CommonJS,
      noEmit: true,
      typeRoots: ["node_modules/@types"],
      jsx: monaco.languages.typescript.JsxEmit.React,
      reactNamespace: "React",
      allowJs: true,
    });

    // Adiciona definições de tipo básicas do React para evitar erros vermelhos excessivos no editor
    monaco.languages.typescript.typescriptDefaults.addExtraLib(
      `
      declare module 'react/jsx-runtime' {
        export default any;
      }
      declare module 'react' {
        export = React;
      }
      declare namespace React {
        function useState<T>(initialState: T | (() => T)): [T, (newState: T | ((prevState: T) => T)) => void];
        function useEffect(effect: () => void | (() => void), deps?: ReadonlyArray<any>): void;
        function useRef<T>(initialValue: T): { current: T };
        interface ReactElement<P = any, T extends string | JSXElementConstructor<any> = string | JSXElementConstructor<any>> {
            type: T;
            props: P;
            key: Key | null;
        }
        type ReactNode = ReactElement;
        // Adicionar mais conforme necessário
      }
      `,
      'ts:react.d.ts'
    );
  };

  // Opções baseadas no modo
  const options: any = {
    minimap: { enabled: mode === 'pro' }, // Lite sem minimap
    lineNumbers: mode === 'pro' ? 'on' : 'off', // Lite sem números de linha (clean)
    folding: mode === 'pro',
    lineDecorationsWidth: mode === 'pro' ? 10 : 0,
    lineNumbersMinChars: mode === 'pro' ? 4 : 0,
    glyphMargin: false,
    fontSize: fontSize,
    fontFamily: "'Fira Code', 'Consolas', 'Monaco', 'Andale Mono', monospace",
    scrollBeyondLastLine: false,
    automaticLayout: true,
    tabSize: 2,
    wordWrap: 'on',
    padding: { top: 16, bottom: 16 },
    readOnly: readOnly,
    contextmenu: mode === 'pro', // Menu de contexto só no Pro
    quickSuggestions: true,
    suggestOnTriggerCharacters: true,
  };

  return (
    <div className="monaco-wrapper" style={{ height, width: '100%', overflow: 'hidden', borderRadius: 'var(--radius, 8px)' }}>
      <Editor
        height="100%"
        defaultLanguage={language}
        language={language}
        value={value}
        theme={theme === 'light' ? 'light' : 'vs-dark'}
        onChange={(val) => onChange(val || '')}
        onMount={handleEditorDidMount}
        options={options}
        loading={<div style={{ padding: 20, color: '#888' }}>Carregando editor...</div>}
      />
    </div>
  );
}
