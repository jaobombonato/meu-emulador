import React from 'react';

interface PhoneFrameProps {
  children: React.ReactNode;
  width: number;
  height: number;
}

export default function PhoneFrame({ children, width, height }: PhoneFrameProps) {
  return (
    <div 
      className="relative mx-auto"
      style={{ width: width + 24, height: height + 80 }}
    >
      {/* Phone body */}
      <div 
        className="absolute inset-0 bg-gray-900 rounded-[40px] shadow-2xl"
        style={{ padding: '12px' }}
      >
        {/* Notch removed to avoid overlap */}
        
        {/* Screen container */}
        <div className="relative w-full h-full bg-white rounded-[32px] overflow-hidden">
          {children}
        </div>
      </div>

      {/* Power button */}
      <div className="absolute right-0 top-24 w-1 h-12 bg-gray-800 rounded-l" />
      
      {/* Volume buttons */}
      <div className="absolute left-0 top-20 w-1 h-8 bg-gray-800 rounded-r" />
      <div className="absolute left-0 top-32 w-1 h-8 bg-gray-800 rounded-r" />
    </div>
  );
}