import React, { useState, Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { LivingRoomScene } from './components/LivingRoomScene';
import { Loader } from '@react-three/drei';
import { Moon, Sun, Tv, Volume2, VolumeX } from 'lucide-react';

export default function App() {
  const [isNight, setIsNight] = useState(true);
  const [tvOn, setTvOn] = useState(true);
  const [volume, setVolume] = useState(0.5);
  const [mediaSrc, setMediaSrc] = useState<string>("https://res.cloudinary.com/dnhjgceru/video/upload/v1764231161/20251127-161207_hc6swk.mp4");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Create a local URL for the uploaded file
      const objectUrl = URL.createObjectURL(file);
      setMediaSrc(objectUrl);
      // Ensure TV is on when new media is loaded
      setTvOn(true);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const toggleVolume = () => {
      setVolume(prev => (prev > 0 ? 0 : 1));
  };

  return (
    <div className="relative w-full h-full bg-black">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="video/mp4,video/webm,video/ogg,image/png,image/jpeg,image/gif,image/webp"
      />

      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full z-10 p-6 flex justify-end items-start pointer-events-none">
        
        {/* Controls - Top Right */}
        <div className="flex flex-col gap-4 pointer-events-auto items-end">
          <ControlBtn 
            icon={isNight ? <Moon size={22} /> : <Sun size={22} />} 
            onClick={() => setIsNight(!isNight)}
            active={isNight}
          />
          <ControlBtn 
            icon={<Tv size={22} />} 
            onClick={() => setTvOn(!tvOn)}
            active={tvOn}
          />
          
          {/* Volume Toggle */}
          {tvOn && (
            <ControlBtn
                icon={volume > 0 ? <Volume2 size={22} /> : <VolumeX size={22} />}
                onClick={toggleVolume}
                active={volume > 0}
            />
          )}
        </div>
      </div>

      {/* 3D Scene */}
      <Canvas shadows camera={{ position: [6, 4, 8], fov: 45 }}>
        <Suspense fallback={null}>
          <LivingRoomScene 
            isNight={isNight} 
            tvOn={tvOn} 
            mediaSrc={mediaSrc}
            onTvClick={triggerFileUpload}
            volume={volume}
          />
        </Suspense>
      </Canvas>
      <Loader />
      
      {/* Footer hint */}
      <div className="absolute bottom-6 w-full text-center pointer-events-none">
         <p className="text-white/30 text-xs tracking-widest uppercase">
            Drag to rotate • Scroll to zoom • Click TV to upload media
         </p>
      </div>
    </div>
  );
}

interface ControlBtnProps {
  icon: React.ReactNode;
  onClick: () => void;
  active: boolean;
}

const ControlBtn: React.FC<ControlBtnProps> = ({ icon, onClick, active }) => (
  <button 
    onClick={onClick}
    className={`
      flex items-center justify-center w-12 h-12 rounded-full backdrop-blur-md transition-all duration-300
      border border-white/10 shadow-lg group
      ${active 
        ? 'bg-amber-500/20 text-amber-100 hover:bg-amber-500/30 ring-1 ring-amber-500/30' 
        : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white hover:scale-105'}
    `}
  >
    <span className="transition-transform duration-300 group-hover:rotate-12 group-active:scale-90">
      {icon}
    </span>
  </button>
);