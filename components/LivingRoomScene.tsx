import React, { useRef } from 'react';
import { OrbitControls, SoftShadows, Stars } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Room } from './Room';
import { Furniture } from './Furniture';
import { TV } from './TV';

interface LivingRoomSceneProps {
  isNight: boolean;
  tvOn: boolean;
  mediaSrc?: string;
  onTvClick?: () => void;
  volume?: number;
}

export const LivingRoomScene: React.FC<LivingRoomSceneProps> = ({ isNight, tvOn, mediaSrc, onTvClick, volume = 0.5 }) => {
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const spotLightTarget = useRef<THREE.Object3D>(new THREE.Object3D());
  
  // Smooth light transitions
  useFrame((state, delta) => {
    if (ambientRef.current) {
      // Day: 0.7 for general visibility, Night: 0.25 for contrast
      const targetIntensity = isNight ? 0.25 : 0.7;
      ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, targetIntensity, delta * 2);
    }
  });

  const bg = isNight ? "#050810" : "#e0e5ec";
  const lightBeamColor = isNight ? "#88bbff" : "#fff5cc";
  const lightBeamOpacity = isNight ? 0.07 : 0.12;

  return (
    <>
      <color attach="background" args={[bg]} />
      {/* Fog: thinner at night to see the beam. 
          For day: reduced near/far slightly compared to previous fix to blend the bright sun better, 
          but keeping it far enough to avoid washing out the room.
      */}
      <fog attach="fog" args={[bg, isNight ? 5 : 8, isNight ? 25 : 60]} />
      
      {/* Lighting Setup */}
      {/* Increased size and reduced focus for much softer, less "solid" shadows */}
      <SoftShadows size={45} samples={20} focus={0} />
      
      {/* Ambient Light: Blue-ish at night, Warm White at day */}
      <ambientLight ref={ambientRef} intensity={0.25} color={isNight ? "#112244" : "#fff0e6"} />
      
      {/* Day Light (Sun) - Only active during day */}
      {!isNight && (
        <directionalLight 
          position={[-15, 8, 2]} // Higher and further back for steeper angle
          intensity={3.0} // Stronger sunlight for high contrast
          castShadow 
          color="#fffce3" 
          shadow-mapSize={[2048, 2048]} 
          shadow-bias={-0.0001}
          shadow-radius={4} 
        >
          <orthographicCamera attach="shadow-camera" args={[-10, 10, -10, 10]} />
        </directionalLight>
      )}

      {/* Night Light (Moon/Street Light) */}
      {isNight && (
        <group>
            <primitive object={spotLightTarget.current} position={[0, 0, 0]} />
            <spotLight
                position={[-10, 5, 0]} 
                target={spotLightTarget.current}
                intensity={50} 
                color="#66aaff"
                angle={0.6} 
                penumbra={1} 
                castShadow
                shadow-mapSize={[2048, 2048]} 
                shadow-bias={-0.0001}
                distance={25}
                decay={1}
            />
        </group>
      )}

      {/* Volumetric Beam Effect (Visible in Day and Night) */}
      <group position={[-4.8, 3.8, 0]} rotation={[0, 0, -Math.PI / 2.5]}>
            <mesh position={[0, -5, 0]}>
            {/* 
                Tip of cone is at (0, 10/2) local. 
                We translate geometry down so the tip is at 0 (the window) 
                and it expands downwards (into the room due to rotation)
            */}
            <cylinderGeometry args={[1.5, 0.1, 10, 32, 1, true]} /> 
            <meshBasicMaterial 
                color={lightBeamColor} 
                transparent 
                opacity={lightBeamOpacity} 
                side={THREE.DoubleSide} 
                depthWrite={false} 
                blending={THREE.AdditiveBlending}
            />
        </mesh>
      </group>

      {isNight && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}

      {/* Indoor Lamp Light (Warm Point) - Always contributes warmth, stronger at night */}
      <pointLight 
        position={[3, 3.5, -3]} 
        intensity={isNight ? 5 : 0.5} // Lower intensity during day
        color="#ffaa44" 
        distance={10} 
        decay={2}
        castShadow
        shadow-bias={-0.0001}
      />
      
      {/* TV Glow Light */}
      <pointLight 
        position={[0, 1.2, -3.5]} 
        intensity={tvOn ? 5 : 0} 
        color="#aaddff" 
        distance={6} 
        decay={2}
      />

      {/* Scene Content */}
      <group position={[0, -1, 0]}>
        <Room isNight={isNight} />
        <Furniture isNight={isNight} />
        <TV 
          isOn={tvOn} 
          position={[0, 1.6, -4]} 
          rotation={[0, 0, 0]} 
          src={mediaSrc}
          onTvClick={onTvClick}
          volume={volume}
        />
      </group>

      {/* Controls */}
      <OrbitControls 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 2}
        minAzimuthAngle={-Math.PI / 4}
        maxAzimuthAngle={Math.PI / 4}
        minDistance={4}
        maxDistance={12}
        enablePan={false}
        target={[0, 1, 0]}
      />
    </>
  );
};
