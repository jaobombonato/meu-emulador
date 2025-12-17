import { useState } from 'react';
import { Toaster } from 'sonner';
import LiteMode from './modes/LiteMode';
import ProMode from './modes/ProMode';

export default function App() {
  const [mode, setMode] = useState('lite');
  
  return (
    <div className="h-screen w-screen overflow-hidden">
      <Toaster position="top-center" richColors />
      {mode === 'lite' ? (
        <LiteMode onSwitchMode={() => setMode('pro')} />
      ) : (
        <ProMode onSwitchMode={() => setMode('lite')} />
      )}
    </div>
  );
}