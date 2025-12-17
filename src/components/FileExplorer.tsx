import React, { useState } from 'react';
import { 
  Folder, 
  FolderOpen, 
  FileCode, 
  ChevronRight, 
  ChevronDown, 
  Trash2,
  FilePlus
} from 'lucide-react';
import { VFSFile, vfs } from '../utils/vfs';
import { toast } from 'sonner';

interface FileExplorerProps {
  files: VFSFile[];
  activeFile: string;
  onFileSelect: (path: string) => void;
  onRefresh: () => void;
}

interface TreeNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children: Record<string, TreeNode>;
}

export default function FileExplorer({ files, activeFile, onFileSelect, onRefresh }: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['/']));

  // Build Tree
  const buildTree = (files: VFSFile[]): TreeNode => {
    const root: TreeNode = { name: '', path: '/', type: 'directory', children: {} };
    
    files.forEach(file => {
      const parts = file.path.split('/').filter(Boolean);
      let current = root;
      
      parts.forEach((part, index) => {
        const isLast = index === parts.length - 1;
        const currentPath = '/' + parts.slice(0, index + 1).join('/');
        
        if (!current.children[part]) {
          current.children[part] = {
            name: part,
            path: currentPath,
            type: isLast ? file.type : 'directory',
            children: {}
          };
        }
        current = current.children[part];
      });
    });
    
    return root;
  };

  const tree = buildTree(files);

  const toggleFolder = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(path)) newExpanded.delete(path);
    else newExpanded.add(path);
    setExpandedFolders(newExpanded);
  };

  const handleDelete = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Deletar ${path}?`)) {
      vfs.deleteFile(path);
      onRefresh();
      toast.success('Deletado com sucesso');
    }
  };

  const handleCreateFile = () => {
    const name = prompt('Nome do arquivo (ex: /components/Header.tsx):');
    if (name) {
      if (vfs.exists(name)) return toast.error('Arquivo já existe');
      vfs.writeFile(name, '// Novo arquivo');
      onRefresh();
      onFileSelect(name.startsWith('/') ? name : '/' + name);
      toast.success('Arquivo criado');
    }
  };

  function renderNode({ node, level = 0 }: { node: TreeNode; level?: number; }): any {
        const isExpanded = expandedFolders.has(node.path);
        const isActive = node.path === activeFile;
        const paddingLeft = level * 12 + 12;

        // Skip rendering root folder itself to avoid extra nesting visual, just render children
        if (node.path === '/') {
            return Object.values(node.children)
                .sort((a, b) => {
                    if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
                    return a.name.localeCompare(b.name);
                })
                .map(child => renderNode({ node: child, level }));
        }

        return (
            <div key={node.path}>
                <div
                    className={`
            flex items-center gap-1 py-1 pr-2 hover:bg-[#2a2d2e] cursor-pointer text-sm select-none
            ${isActive ? 'bg-[#37373d] text-white' : 'text-gray-400'}
          `}
                    style={{ paddingLeft: `${paddingLeft}px` }}
                    onClick={(e) => {
                        if (node.type === 'directory') toggleFolder(node.path, e);
                        else onFileSelect(node.path);
                    } }
                >
                    {node.type === 'directory' ? (
                        <span onClick={(e) => toggleFolder(node.path, e)} className="mr-1">
                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </span>
                    ) : (
                        <span className="w-4" /> // Spacer
                    )}

                    {node.type === 'directory' ? (
                        isExpanded ? <FolderOpen size={14} className="text-yellow-500" /> : <Folder size={14} className="text-yellow-500" />
                    ) : (
                        <FileCode size={14} className="text-blue-400" />
                    )}

                    <span className="ml-1 truncate flex-1">{node.name}</span>

                    <div className="opacity-0 group-hover:opacity-100 flex items-center">
                        <button onClick={(e) => handleDelete(node.path, e)} className="hover:text-red-400 p-0.5"><Trash2 size={12} /></button>
                    </div>
                </div>

                {node.type === 'directory' && isExpanded && (
                    <div>
                        {Object.values(node.children)
                            .sort((a, b) => {
                                if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
                                return a.name.localeCompare(b.name);
                            })
                            .map(child => renderNode({ node: child, level: level + 1 }))}
                    </div>
                )}
            </div>
        );
    }

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-gray-300">
      <div className="flex items-center justify-between p-3 text-xs font-bold uppercase tracking-wider text-gray-400 border-b border-[#2b2b2b]">
        <span>Explorer</span>
        <div className="flex gap-2">
            <button onClick={handleCreateFile} title="Novo Arquivo" className="hover:text-white"><FilePlus size={14}/></button>
        </div>
      </div>
      <div className="flex-1 overflow-auto py-2">
         {renderNode({ node: tree })}
      </div>
    </div>
  );
}
