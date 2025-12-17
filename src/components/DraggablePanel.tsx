import React, { useRef, useEffect, useState } from 'react';
import { X, GripHorizontal } from 'lucide-react';

interface DraggablePanelProps {
  id: string;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  isActive: boolean;
  onActivate: () => void;
  initialPosition?: { x: number; y: number };
  width?: number;
  height?: number;
}

export default function DraggablePanel({
  id,
  title,
  children,
  onClose,
  isActive,
  onActivate,
  initialPosition = { x: 70, y: 70 },
  width = 500,
  height = 600,
}: DraggablePanelProps) {
  const [position, setPosition] = useState(initialPosition);
  const [size, setSize] = useState({ width, height });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const panelRef = useRef<HTMLDivElement>(null);

  // Bring to front when clicked
  const handleMouseDown = (e: React.MouseEvent) => {
    onActivate();
  };

  // Drag logic
  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if (e.target instanceof Element && e.target.closest('button')) return;
    
    setIsDragging(true);
    const rect = panelRef.current?.getBoundingClientRect();
    if (rect) {
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <div
      ref={panelRef}
      className={`fixed rounded-xl shadow-2xl bg-white border border-gray-200 overflow-hidden flex flex-col transition-shadow duration-200 ${
        isActive ? 'z-50 ring-2 ring-blue-500/20 shadow-blue-500/10' : 'z-40 opacity-95'
      }`}
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
      }}
      onMouseDown={handleMouseDown}
    >
      {/* Header */}
      <div
        className={`h-10 bg-gray-50 border-b border-gray-200 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing ${
          isActive ? 'bg-gray-100' : ''
        }`}
        onMouseDown={handleHeaderMouseDown}
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 select-none">
          <GripHorizontal className="w-4 h-4 text-gray-400" />
          {title}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="p-1 hover:bg-gray-200 rounded-md text-gray-500 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto bg-white">
        {children}
      </div>
      
      {/* Resizer handle (simplified for corner) */}
      <div 
        className="absolute bottom-0 right-0 w-4 h-4 cursor-nwse-resize"
        onMouseDown={(e) => {
           // Resize logic could go here, for now simpler implementation
        }}
      />
    </div>
  );
}
