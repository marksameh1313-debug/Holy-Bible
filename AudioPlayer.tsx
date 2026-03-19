
import React, { useState, useEffect, useRef } from 'react';

interface AudioPlayerProps {
  audioBuffer: AudioBuffer | null;
  onToggleText: () => void;
  showText: boolean;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioBuffer, onToggleText, showText }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);

  useEffect(() => {
    if (audioBuffer) {
      setDuration(audioBuffer.duration);
    }
    return () => stopAudio();
  }, [audioBuffer]);

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      sourceNodeRef.current.stop();
      sourceNodeRef.current = null;
    }
  };

  const playAudio = (offset: number) => {
    if (!audioBuffer) return;
    
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    
    stopAudio();
    
    const source = audioCtxRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioCtxRef.current.destination);
    
    source.onended = () => {
        if (isPlaying) setIsPlaying(false);
    };

    source.start(0, offset);
    sourceNodeRef.current = source;
    startTimeRef.current = audioCtxRef.current.currentTime - offset;
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (isPlaying) {
      pausedTimeRef.current = currentTime;
      stopAudio();
      setIsPlaying(false);
    } else {
      playAudio(pausedTimeRef.current);
    }
  };

  useEffect(() => {
    let interval: any;
    if (isPlaying) {
      interval = setInterval(() => {
        if (audioCtxRef.current) {
          const now = audioCtxRef.current.currentTime - startTimeRef.current;
          setCurrentTime(now);
          if (now >= duration) {
            setIsPlaying(false);
            setCurrentTime(0);
            pausedTimeRef.current = 0;
            clearInterval(interval);
          }
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, duration]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    pausedTimeRef.current = time;
    if (isPlaying) {
      playAudio(time);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!audioBuffer) return null;

  return (
    <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-lg w-full max-w-lg mx-auto mt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 mb-4">
        <button 
          onClick={togglePlay}
          className="bg-red-600 text-white p-4 rounded-full shadow-lg hover:scale-105 transition-transform"
        >
          {isPlaying ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          )}
        </button>
        <div className="flex-1">
          <input 
            type="range"
            min="0"
            max={duration}
            step="0.1"
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
          />
          <div className="flex justify-between mt-2 text-xs text-gray-400 font-medium">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>
      
      <button 
        onClick={onToggleText}
        className="w-full text-center py-2 text-green-700 font-semibold hover:bg-green-50 rounded-lg transition-colors border border-green-100 flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
          <path d="M8 7h6" /><path d="M8 11h8" /><path d="M8 15h6" />
        </svg>
        {showText ? 'إخفاء النص' : 'عرض النص'}
      </button>
    </div>
  );
};

export default AudioPlayer;
