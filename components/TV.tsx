import React, { useEffect, Suspense, useState, useRef } from 'react';
import { RoundedBox, useVideoTexture, useTexture } from '@react-three/drei';
import * as THREE from 'three';

interface TVProps {
  isOn: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
  src?: string;
  onTvClick?: () => void;
  volume?: number;
}

const DEFAULT_SRC = "https://res.cloudinary.com/dnhjgceru/video/upload/v1764231161/20251127-161207_hc6swk.mp4";
const SCREEN_WIDTH = 3.0;
const SCREEN_HEIGHT = 1.7;
const SCREEN_ASPECT = SCREEN_WIDTH / SCREEN_HEIGHT;

const VideoMaterial = ({ url, isOn, volume = 0.5 }: { url: string; isOn: boolean; volume?: number }) => {
    const texture = useVideoTexture(url, {
        unsuspend: 'canplay',
        muted: true, // Start muted to satisfy autoplay policies
        loop: true,
        start: true,
        crossOrigin: 'Anonymous'
    });

    useEffect(() => {
        const vid = texture.image;
        if (vid) {
            // Volume and Mute control
            vid.volume = volume;
            vid.muted = volume === 0;

            if (isOn) {
                vid.play().catch((e: any) => console.log("Autoplay prevented:", e));
            } else {
                vid.pause();
            }
        }

        // Cleanup function: Pause and mute when component unmounts or updates
        return () => {
            if (vid) {
                vid.pause();
                vid.muted = true;
            }
        };
    }, [texture, isOn, volume]);

    // Aspect Ratio "Cover" Logic
    useEffect(() => {
        const vid = texture.image;
        if (!vid) return;

        const updateAspect = () => {
            const videoAspect = vid.videoWidth / vid.videoHeight;
            
            if (videoAspect > SCREEN_ASPECT) {
                // Video is wider than screen: Crop sides
                texture.repeat.set(SCREEN_ASPECT / videoAspect, 1);
                texture.offset.set((1 - texture.repeat.x) / 2, 0);
            } else {
                // Video is taller/narrower than screen: Crop top/bottom
                texture.repeat.set(1, videoAspect / SCREEN_ASPECT);
                texture.offset.set(0, (1 - texture.repeat.y) / 2);
            }
            texture.needsUpdate = true;
        };

        if (vid.readyState >= 2) { // HAVE_CURRENT_DATA
            updateAspect();
        }
        vid.addEventListener('loadedmetadata', updateAspect);
        vid.addEventListener('resize', updateAspect);
        return () => {
            vid.removeEventListener('loadedmetadata', updateAspect);
            vid.removeEventListener('resize', updateAspect);
        };
    }, [texture]);

    return <meshBasicMaterial map={texture} toneMapped={false} />;
};

const ImageMaterial = ({ url }: { url: string }) => {
    const texture = useTexture(url);

    // Aspect Ratio "Cover" Logic for Images
    useEffect(() => {
        if (!texture.image) return;
        const img = texture.image as HTMLImageElement;
        const imgAspect = img.width / img.height;

        if (imgAspect > SCREEN_ASPECT) {
            texture.repeat.set(SCREEN_ASPECT / imgAspect, 1);
            texture.offset.set((1 - texture.repeat.x) / 2, 0);
        } else {
            texture.repeat.set(1, imgAspect / SCREEN_ASPECT);
            texture.offset.set(0, (1 - texture.repeat.y) / 2);
        }
        texture.needsUpdate = true;
    }, [texture]);

    return <meshBasicMaterial map={texture} toneMapped={false} />;
};

export const TV: React.FC<TVProps> = ({ isOn, position, rotation, src = DEFAULT_SRC, onTvClick, volume = 0.5 }) => {
    const isVideo = React.useMemo(() => {
        if (!src) return false;
        if (src.match(/\.(mp4|webm|ogg|mov)$/i)) return true;
        if (src.includes("/video/")) return true;
        if (src.match(/\.(jpg|jpeg|png|gif|webp)$/i)) return false;
        // Default blob assumption: video
        return true; 
    }, [src]);
    
    const [hovered, setHover] = useState(false);

    useEffect(() => {
        document.body.style.cursor = hovered ? 'pointer' : 'auto';
        return () => { document.body.style.cursor = 'auto'; };
    }, [hovered]);

  return (
    <group 
        position={position} 
        rotation={rotation}
        onClick={(e) => {
            e.stopPropagation();
            onTvClick && onTvClick();
        }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
        onPointerOut={(e) => { e.stopPropagation(); setHover(false); }}
    >
      {/* TV Frame */}
      <RoundedBox args={[3.2, 1.9, 0.15]} radius={0.05} smoothness={4} castShadow>
        <meshStandardMaterial color={hovered ? "#222" : "#111"} roughness={0.4} metalness={0.8} />
      </RoundedBox>

      {/* Screen */}
      <mesh position={[0, 0, 0.08]}>
        <planeGeometry args={[SCREEN_WIDTH, SCREEN_HEIGHT]} />
        {isOn ? (
             <Suspense fallback={<meshStandardMaterial color="#111" />}>
                 {isVideo 
                    ? <VideoMaterial key={src} url={src} isOn={isOn} volume={volume} /> 
                    : <ImageMaterial key={src} url={src} />
                 }
             </Suspense>
        ) : (
            <meshStandardMaterial color="#050505" roughness={0.1} metalness={0.9} />
        )}
      </mesh>
      
      {/* Glow Effect */}
      {isOn && (
         <rectAreaLight 
            width={SCREEN_WIDTH} 
            height={SCREEN_HEIGHT} 
            color="#aaddff" 
            intensity={5} 
            position={[0, 0, 0.2]} 
            rotation={[0, Math.PI, 0]} 
         />
      )}
    </group>
  );
};