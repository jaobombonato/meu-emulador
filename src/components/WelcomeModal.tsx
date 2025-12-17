import React, { useState, useEffect } from 'react';
import { Play, Code, Zap, X, Terminal } from 'lucide-react';
import { EXAMPLES } from '../utils/constants';

interface WelcomeModalProps {
  onSelectExample: (example: any) => void;
  onClose: () => void;
  isOpen: boolean;
}

export default function WelcomeModal({ onSelectExample, onClose, isOpen }: WelcomeModalProps) {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
        setShouldShow(true);
    } else {
        setTimeout(() => setShouldShow(false), 300); // Wait for anim
    }
  }, [isOpen]);

  if (!shouldShow) return null;

  return (
    <div className={`fixed inset-0 z-[60] flex items-center justify-center p-4 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className={`relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] transition-transform duration-300 transform ${isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}>
        
        {/* Left Side: Hero */}
        <div className="bg-gray-900 text-white p-8 md:w-2/5 flex flex-col justify-between relative overflow-hidden">
           <div className="absolute top-0 right-0 p-12 opacity-10 transform translate-x-10 -translate-y-10">
              <Terminal className="w-64 h-64 text-blue-500" />
           </div>
           
           <div className="relative z-10">
             <div className="w-12 h-12 bg-gradient-to-tr from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/30">
                <Code className="w-6 h-6 text-white" />
             </div>
             <h1 className="text-3xl font-bold mb-2">Bem-vindo ao <br/><span className="text-blue-400">TsX Studio</span></h1>
             <p className="text-gray-400 text-sm leading-relaxed">
               Sua IDE mobile profissional. Crie, teste e exporte aplicações React Native (Web) com qualidade de produção em segundos.
             </p>
           </div>

           <div className="relative z-10 mt-8 space-y-4">
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-white/10 rounded-lg"><Zap className="w-4 h-4 text-yellow-400" /></div>
                 <div className="text-sm"><span className="font-bold">Rápido:</span> Compilação instantânea</div>
              </div>
              <div className="flex items-center gap-3">
                 <div className="p-2 bg-white/10 rounded-lg"><Play className="w-4 h-4 text-green-400" /></div>
                 <div className="text-sm"><span className="font-bold">Real-time:</span> Preview interativo</div>
              </div>
           </div>
        </div>

        {/* Right Side: Selection */}
        <div className="p-8 md:w-3/5 flex flex-col bg-gray-50">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">Comece com um Template</h2>
              <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition text-gray-500"><X className="w-5 h-5" /></button>
           </div>

           <div className="grid grid-cols-1 gap-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
              {EXAMPLES.map((ex, i) => (
                 <button 
                   key={i}
                   onClick={() => onSelectExample(ex)}
                   className="group text-left p-4 bg-white border border-gray-200 hover:border-blue-400 hover:ring-2 hover:ring-blue-100 rounded-2xl transition-all shadow-sm hover:shadow-md flex items-start gap-4"
                 >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                       i === 0 ? 'bg-blue-100 text-blue-600' : 
                       i === 1 ? 'bg-orange-100 text-orange-600' : 
                       'bg-purple-100 text-purple-600'
                    }`}>
                       {i === 0 ? '💰' : i === 1 ? '🍔' : '🎨'}
                    </div>
                    <div>
                       <h3 className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors">{ex.name}</h3>
                       <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                         Template completo com design system, ícones e lógica React.
                       </p>
                    </div>
                 </button>
              ))}
              
              <button 
                 onClick={onClose}
                 className="group text-left p-4 border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-2xl transition-all flex items-center justify-center gap-2 text-gray-500 hover:text-gray-700 min-h-[80px]"
              >
                 <Code className="w-5 h-5" />
                 <span className="font-semibold">Projeto em Branco</span>
              </button>
           </div>
        </div>

      </div>
    </div>
  );
}
