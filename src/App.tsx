import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer, { Track } from './components/MusicPlayer';
import TerminalLog from './components/TerminalLog';

const TRACKS: Track[] = [
  {
    id: 1,
    title: "SYS.REQ(AUDIO_01)",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/200/200"
  },
  {
    id: 2,
    title: "MEMORY_LEAK.WAV",
    artist: "NULL_POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/200/200"
  },
  {
    id: 3,
    title: "BUFFER_OVERFLOW",
    artist: "CORRUPTED_SECTOR",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/200/200"
  }
];

export default function App() {
  return (
    <div className="min-h-screen bg-[#050505] text-[#00ffff] font-digital overflow-hidden flex flex-col selection:bg-[#ff00ff] selection:text-[#050505]">
      {/* CRT & Noise Overlays */}
      <div className="crt fixed inset-0 z-50 pointer-events-none"></div>
      <div className="static-noise"></div>
      
      <TerminalLog />

      {/* Main Content */}
      <main className="flex-1 relative z-10 flex flex-col items-center justify-center pb-32 pt-8 overflow-y-auto screen-tear">
        <div className="text-center mb-4 border-b-4 border-[#ff00ff] pb-2 px-8">
          <h1 
            className="text-5xl md:text-7xl font-black text-[#00ffff] glitch-text tracking-widest"
            data-text="SYSTEM.EXEC(SNAKE)"
          >
            SYSTEM.EXEC(SNAKE)
          </h1>
          <p className="text-[#ff00ff] tracking-[0.5em] text-xl mt-2 glitch-text" data-text="AWAITING_INPUT...">
            AWAITING_INPUT...
          </p>
        </div>
        
        <SnakeGame />
      </main>

      {/* Music Player */}
      <MusicPlayer tracks={TRACKS} />
    </div>
  );
}
