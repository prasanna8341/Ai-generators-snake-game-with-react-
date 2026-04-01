import React, { useEffect, useState } from 'react';

const LOG_MESSAGES = [
  "INITIALIZING KERNEL...",
  "LOADING MODULE: SNAKE_ENTITY_V1.4",
  "ALLOCATING MEMORY: 0x00FF4A2B",
  "WARNING: DATA CORRUPTION DETECTED IN SECTOR 7",
  "BYPASSING SECURITY PROTOCOLS...",
  "ESTABLISHING NEURAL LINK...",
  "SYNCING AUDIO THREADS...",
  "ERR: UNEXPECTED_TOKEN IN AUDIO_BUFFER",
  "OVERRIDING...",
  "SYSTEM ONLINE.",
  "AWAITING USER INPUT.",
  "MEMORY LEAK DETECTED: IGNORING.",
  "CPU TEMP: 89C - CRITICAL",
  "RE-ROUTING POWER TO DISPLAY MATRIX",
  "INJECTING GLITCH_PROTOCOLS",
  "FRAGMENTATION AT 84%",
  "DECRYPTING PAYLOAD...",
  "CONNECTION LOST. RETRYING...",
];

export default function TerminalLog() {
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (Math.random() > 0.3) {
        const newLog = `[${new Date().toISOString().split('T')[1].slice(0, -1)}] ${LOG_MESSAGES[Math.floor(Math.random() * LOG_MESSAGES.length)]}`;
        setLogs(prev => [...prev.slice(-15), newLog]);
      }
    }, 800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute top-0 left-0 w-64 h-full p-4 pointer-events-none overflow-hidden opacity-50 hidden lg:block z-0">
      <div className="flex flex-col justify-end h-full space-y-1">
        {logs.map((log, i) => (
          <div key={i} className="text-[#00ffff] text-xs font-digital tracking-widest opacity-80" style={{ textShadow: '1px 0 #ff00ff' }}>
            {log}
          </div>
        ))}
        <div className="text-[#ff00ff] text-xs font-digital tracking-widest animate-pulse mt-2">
          _
        </div>
      </div>
    </div>
  );
}
