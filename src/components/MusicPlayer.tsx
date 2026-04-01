import React, { useEffect, useRef, useState } from 'react';

export interface Track {
  id: number;
  title: string;
  artist: string;
  url: string;
  cover: string;
}

interface MusicPlayerProps {
  tracks: Track[];
}

export default function MusicPlayer({ tracks }: MusicPlayerProps) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    handleNext();
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newProgress = parseFloat(e.target.value);
    setProgress(newProgress);
    if (audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = (newProgress / 100) * audioRef.current.duration;
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black border-t-4 border-[#00ffff] p-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-50 shadow-[0_-4px_0px_#ff00ff]">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      {/* Track Info */}
      <div className="flex items-center gap-4 w-full sm:w-1/3">
        <div className="relative w-16 h-16 border-2 border-[#ff00ff] overflow-hidden bg-black">
          <img src={currentTrack.cover} alt={currentTrack.title} className="w-full h-full object-cover grayscale contrast-150 mix-blend-screen" referrerPolicy="no-referrer" />
          {isPlaying && (
            <div className="absolute inset-0 bg-[#00ffff]/30 mix-blend-overlay animate-pulse" />
          )}
        </div>
        <div className="flex flex-col overflow-hidden">
          <span className="text-[#00ffff] text-2xl truncate glitch-text" data-text={currentTrack.title}>
            {currentTrack.title}
          </span>
          <span className="text-[#ff00ff] text-lg truncate bg-black px-1 border border-[#ff00ff]/50 w-fit">
            ID: {currentTrack.artist}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center w-full sm:w-1/3 gap-4">
        <div className="flex items-center gap-8">
          <button onClick={handlePrev} className="text-[#00ffff] hover:text-black hover:bg-[#00ffff] border-2 border-[#00ffff] px-2 py-1 transition-none text-xl">
            [PREV]
          </button>
          <button 
            onClick={handlePlayPause} 
            className="text-black bg-[#ff00ff] border-2 border-[#ff00ff] px-4 py-1 hover:bg-black hover:text-[#ff00ff] transition-none text-2xl font-bold"
          >
            {isPlaying ? 'HALT' : 'EXEC'}
          </button>
          <button onClick={handleNext} className="text-[#00ffff] hover:text-black hover:bg-[#00ffff] border-2 border-[#00ffff] px-2 py-1 transition-none text-xl">
            [NEXT]
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full flex items-center gap-2">
          <span className="text-[#ff00ff] text-sm">0x00</span>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={progress || 0} 
            onChange={handleProgressChange}
            className="w-full h-4 bg-black border-2 border-[#00ffff] appearance-none cursor-pointer rounded-none"
            style={{
              background: `linear-gradient(to right, #ff00ff ${progress}%, #000000 ${progress}%)`
            }}
          />
          <span className="text-[#ff00ff] text-sm">0xFF</span>
        </div>
      </div>

      {/* Volume */}
      <div className="hidden sm:flex flex-col items-end justify-center gap-2 w-1/3">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsMuted(!isMuted)} className="text-[#00ffff] hover:bg-[#00ffff] hover:text-black border border-[#00ffff] px-2">
            {isMuted || volume === 0 ? 'VOL:MUTE' : 'VOL:ACTV'}
          </button>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume} 
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className="w-32 h-4 bg-black border-2 border-[#ff00ff] appearance-none cursor-pointer rounded-none"
            style={{
              background: `linear-gradient(to right, #00ffff ${(isMuted ? 0 : volume) * 100}%, #000000 ${(isMuted ? 0 : volume) * 100}%)`
            }}
          />
        </div>
        {isPlaying && (
          <div className="text-[#00ffff] text-xs font-digital opacity-70 tracking-widest animate-pulse">
            STREAM: {Math.floor(Math.random() * 0xFFFFFFFF).toString(16).toUpperCase().padStart(8, '0')} {Math.floor(Math.random() * 0xFFFFFFFF).toString(16).toUpperCase().padStart(8, '0')}
          </div>
        )}
      </div>
    </div>
  );
}
