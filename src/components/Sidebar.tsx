import React from 'react';
import { 
  PanelLeftClose, 
  PanelLeftOpen, 
  Plus, 
  FileCode, 
  FolderArchive,
  Download, 
  Sparkles,
  LucideIcon
} from 'lucide-react';

export interface SidebarItem {
  id: string;
  icon: LucideIcon;
  label: string;
}

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activePanel: string | null;
  onPanelClick: (panelId: string) => void;
  items: SidebarItem[];
}

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  activePanel,
  onPanelClick,
  items,
  onSwitchMode, // New prop
}: SidebarProps & { onSwitchMode?: () => void }) {
  return (
    <div
      className={`${
        collapsed ? 'w-16' : 'w-64'
      } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col shadow-xl z-50`}
    >
      {/* Header: Toggle + Title */}
      <div className="h-16 flex items-center border-b border-gray-200 px-0 relative">
         <button
          onClick={onToggleCollapse}
          className="w-16 h-16 flex items-center justify-center hover:bg-gray-50 transition-colors flex-shrink-0"
          title={collapsed ? 'Expandir' : 'Recolher'}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-6 h-6 text-blue-600" />
          ) : (
            <PanelLeftClose className="w-6 h-6 text-gray-600" />
          )}
        </button>
        
        <div className={`overflow-hidden transition-all duration-300 whitespace-nowrap ${collapsed ? 'w-0 opacity-0' : 'w-48 opacity-100'}`}>
            <h1 className="font-bold text-gray-800 text-lg">TsX Studio</h1>
            <p className="text-xs text-blue-600 font-medium tracking-wide">Mobile PlayGround</p>
        </div>
      </div>

      {/* Menu items */}
      <div className="flex-1 py-4 overflow-y-auto space-y-1">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onPanelClick(item.id)}
            className={`w-full h-12 flex items-center gap-3 px-4 hover:bg-gray-50 transition-colors relative group ${
              activePanel === item.id
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-600'
            }`}
            title={collapsed ? item.label : ''}
          >
            {activePanel === item.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r" />
            )}
            <item.icon
              className={`w-6 h-6 flex-shrink-0 ${
                activePanel === item.id ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'
              }`}
            />
            {!collapsed && (
              <span className={`text-sm font-medium transition-opacity duration-200`}>
                {item.label}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Footer: Mode Switch */}
      <div className="p-4 border-t border-gray-200 bg-gray-50 flex flex-col items-center">
          {!collapsed ? (
            <div className="w-full text-center">
                <button
                   onClick={onSwitchMode}
                   className="w-full py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition text-sm font-medium shadow-md flex items-center justify-center gap-2 mb-2"
                >
                   <span>Modo Profissional</span>
                </button>
                <p className="text-[10px] text-gray-400 font-medium">TsX Studio - Seu Emulador React</p>
            </div>
          ) : (
             <button
               onClick={onSwitchMode}
               className="w-full flex items-center justify-center group"
               title="Modo Profissional"
             >
                <div className="w-10 h-10 rounded-full bg-gray-900 group-hover:bg-black text-white flex items-center justify-center font-bold text-[10px] shadow-md transition-all transform group-hover:scale-110 aspect-square">
                    PRO
                </div>
             </button>
          )}
      </div>

       {/* Vertical Footer Text (Collapsed Only) - Separated Container */}
       {collapsed && (
          <div className="pb-4 flex justify-center">
             <div className="writing-vertical-rl transform rotate-180 text-gray-300 text-[10px] font-bold tracking-widest whitespace-nowrap opacity-40 select-none py-2">
                 TsX Studio
             </div>
          </div>
       )}
    </div>
  );
}

// Export default sidebar items for Lite mode
export const LITE_SIDEBAR_ITEMS: SidebarItem[] = [
  { id: 'new', icon: Plus, label: 'Novo Projeto' },
  { id: 'editor', icon: FileCode, label: 'Editor' },
  { id: 'import', icon: FolderArchive, label: 'Importar' },
  { id: 'export', icon: Download, label: 'Exportar' },
  { id: 'ai', icon: Sparkles, label: 'IA' },
];