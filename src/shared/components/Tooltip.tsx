import React from 'react';

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

export const Tooltip: React.FC<TooltipProps> = ({ content, children }) => {
  return (
    <div className="group relative">
      {children}
      <div className="invisible group-hover:visible absolute z-50 p-2 bg-gray-800 text-white text-sm rounded shadow-lg">
        {content}
      </div>
    </div>
  );
}; 