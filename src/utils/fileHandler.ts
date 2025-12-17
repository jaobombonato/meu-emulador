import JSZip from 'jszip';

export interface FileCache {
  [filename: string]: string;
}

export async function handleFileImport(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string || '');
    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsText(file);
  });
}

export async function handleZipImport(file: File): Promise<{
  files: string[];
  cache: FileCache;
  mainFile: string | null;
}> {
  const zip = await JSZip.loadAsync(file);
  const cache: FileCache = {};
  const files: string[] = [];

  for (const [name, entry] of Object.entries(zip.files)) {
    if (!entry.dir && (name.endsWith('.tsx') || name.endsWith('.ts'))) {
      cache[name] = await entry.async('text');
      files.push(name);
    }
  }

  // Find main file
  const mainFile =
    files.find((f) => f.toLowerCase().includes('app.tsx')) ||
    files.find((f) => f.toLowerCase().includes('index.tsx')) ||
    files.find((f) => f.toLowerCase().includes('main.tsx')) ||
    files[0] ||
    null;

  return { files, cache, mainFile };
}

export function exportCode(code: string, filename: string = 'App.tsx'): void {
  const blob = new Blob([code], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function exportProject(
  code: string,
  projectName: string = 'mobile-playground-project'
): Promise<void> {
  const zip = new JSZip();

  // Add main files
  zip.file('App.tsx', code);
  zip.file('package.json', JSON.stringify({
    name: projectName,
    version: '1.0.0',
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vite build',
      preview: 'vite preview'
    },
    dependencies: {
      react: '^18.2.0',
      'react-dom': '^18.2.0'
    },
    devDependencies: {
      '@types/react': '^18.2.0',
      '@types/react-dom': '^18.2.0',
      '@vitejs/plugin-react': '^4.0.0',
      typescript: '^5.0.0',
      vite: '^4.3.0'
    }
  }, null, 2));

  zip.file('index.html', `<!DOCTYPE html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`);

  zip.file('src/main.tsx', `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)`);

  zip.file('tsconfig.json', JSON.stringify({
    compilerOptions: {
      target: 'ES2020',
      useDefineForClassFields: true,
      lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      module: 'ESNext',
      skipLibCheck: true,
      moduleResolution: 'bundler',
      allowImportingTsExtensions: true,
      resolveJsonModule: true,
      isolatedModules: true,
      noEmit: true,
      jsx: 'react-jsx',
      strict: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true
    },
    include: ['src'],
    references: [{ path: './tsconfig.node.json' }]
  }, null, 2));

  zip.file('vite.config.ts', `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`);

  zip.file('README.md', `# ${projectName}

Projeto criado com Mobile Playground.

## Instalação

\`\`\`bash
npm install
\`\`\`

## Desenvolvimento

\`\`\`bash
npm run dev
\`\`\`

## Build

\`\`\`bash
npm run build
\`\`\`
`);

  // Generate and download ZIP
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${projectName}.zip`;
  a.click();
  URL.revokeObjectURL(url);
}