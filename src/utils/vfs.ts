export interface VFSFile {
  path: string
  content: string
  type: 'file' | 'directory'
}

export class VirtualFileSystem {
  private files: Map<string, string> = new Map()

  writeFile(path: string, content: string): void {
    this.files.set(this.normalizePath(path), content)
    this.persist()
  }

  readFile(path: string): string | null {
    return this.files.get(this.normalizePath(path)) || null
  }

  deleteFile(path: string): void {
    this.files.delete(this.normalizePath(path))
    this.persist()
  }

  listFiles(): VFSFile[] {
    const result: VFSFile[] = []
    const dirs = new Set<string>()

    this.files.forEach((content, path) => {
      result.push({ path, content, type: 'file' })
      
      const parts = path.split('/').slice(0, -1)
      for (let i = 1; i <= parts.length; i++) {
        const dir = parts.slice(0, i).join('/')
        if (dir) dirs.add(dir)
      }
    })

    dirs.forEach(path => {
      result.push({ path, content: '', type: 'directory' })
    })

    return result.sort((a, b) => {
      // Directories first
      if (a.type !== b.type) return a.type === 'directory' ? -1 : 1
      return a.path.localeCompare(b.path)
    })
  }

  exists(path: string): boolean {
    return this.files.has(this.normalizePath(path))
  }

  clear(): void {
    this.files.clear()
    this.persist()
  }

  getState(): Record<string, string> {
    const state: Record<string, string> = {}
    this.files.forEach((content, path) => {
      state[path] = content
    })
    return state
  }

  loadState(state: Record<string, string>): void {
    this.files.clear()
    Object.entries(state).forEach(([path, content]) => {
      this.files.set(this.normalizePath(path), content)
    })
  }

  private normalizePath(path: string): string {
    // Remove ./ do início se existir
    const cleanPath = path.startsWith('./') ? path.slice(2) : path
    return cleanPath.startsWith('/') ? cleanPath : '/' + cleanPath
  }

  private persist() {
    // Basic auto-save to localStorage
    const state = this.getState();
    localStorage.setItem('tsx_ide_vfs', JSON.stringify(state));
  }
}

export const vfs = new VirtualFileSystem();

// Carregar estado inicial se existir
try {
  const saved = localStorage.getItem('tsx_ide_vfs');
  if (saved) {
    vfs.loadState(JSON.parse(saved));
  } else {
    // Estado inicial padrão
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
  }
} catch (e) {
  console.error('Failed to load VFS state', e);
}
