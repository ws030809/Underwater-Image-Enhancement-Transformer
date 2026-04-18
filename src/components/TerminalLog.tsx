import React, { useEffect, useRef } from 'react';

interface TerminalLogProps {
  logs: string[];
}

export const TerminalLog: React.FC<TerminalLogProps> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div 
      ref={scrollRef}
      className="bg-black/80 font-mono text-[10px] text-[#555] p-4 h-full overflow-y-auto rounded-md border border-white/5"
    >
      {logs.map((log, i) => (
        <div key={i} className="mb-1">
          <span className="text-white/30 mr-2">[{new Date().toLocaleTimeString()}]</span>
          {log}
        </div>
      ))}
    </div>
  );
};
