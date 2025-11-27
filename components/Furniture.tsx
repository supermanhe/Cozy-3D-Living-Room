import React from 'react';
import { RoundedBox } from '@react-three/drei';

interface FurnitureProps {
    isNight?: boolean;
}

export const Furniture: React.FC<FurnitureProps> = ({ isNight = false }) => {
  return (
    <group>
      {/* Sofa */}
      <group position={[0, 0.4, 2]} rotation={[0, Math.PI, 0]}>
        {/* Base */}
        <RoundedBox args={[3.2, 0.6, 1]} radius={0.1} smoothness={4} castShadow receiveShadow position={[0, 0, 0]}>
          <meshStandardMaterial color="#2a3b55" roughness={0.8} />
        </RoundedBox>
        {/* Backrest */}
        <RoundedBox args={[3.2, 0.8, 0.4]} radius={0.1} smoothness={4} castShadow receiveShadow position={[0, 0.6, -0.3]}>
          <meshStandardMaterial color="#2a3b55" roughness={0.8} />
        </RoundedBox>
        {/* Armrest L */}
        <RoundedBox args={[0.5, 0.6, 1.1]} radius={0.1} smoothness={4} castShadow receiveShadow position={[-1.6, 0.2, 0]}>
          <meshStandardMaterial color="#2a3b55" roughness={0.8} />
        </RoundedBox>
        {/* Armrest R */}
        <RoundedBox args={[0.5, 0.6, 1.1]} radius={0.1} smoothness={4} castShadow receiveShadow position={[1.6, 0.2, 0]}>
          <meshStandardMaterial color="#2a3b55" roughness={0.8} />
        </RoundedBox>
      </group>

      {/* Coffee Table */}
      <group position={[0, 0.3, -0.5]}>
        <RoundedBox args={[1.8, 0.1, 1]} radius={0.02} smoothness={4} castShadow receiveShadow position={[0, 0.2, 0]}>
           <meshStandardMaterial color="#5c4033" roughness={0.2} metalness={0.1} />
        </RoundedBox>
        {/* Legs */}
        <mesh position={[-0.8, -0.1, -0.4]} castShadow>
          <cylinderGeometry args={[0.04, 0.02, 0.6]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0.8, -0.1, -0.4]} castShadow>
          <cylinderGeometry args={[0.04, 0.02, 0.6]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[-0.8, -0.1, 0.4]} castShadow>
          <cylinderGeometry args={[0.04, 0.02, 0.6]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0.8, -0.1, 0.4]} castShadow>
          <cylinderGeometry args={[0.04, 0.02, 0.6]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
      </group>

      {/* Floor Lamp */}
      <group position={[3, 0, -3]}>
        {/* Base */}
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.4, 0.1]} />
            <meshStandardMaterial color="#222" />
        </mesh>
        {/* Pole */}
        <mesh position={[0, 2, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 4]} />
            <meshStandardMaterial color="#222" metalness={0.5} />
        </mesh>
        {/* Shade */}
        <mesh position={[0, 3.8, 0]} castShadow>
            <coneGeometry args={[0.6, 0.8, 32, 1, true]} />
            <meshStandardMaterial 
                color="#f0e6d2" 
                side={2} 
                transparent 
                opacity={0.95} 
                emissive="#ffaa44" 
                emissiveIntensity={isNight ? 1.5 : 0.5} 
            />
        </mesh>
        {/* Bulb visual */}
        <mesh position={[0, 3.6, 0]}>
            <sphereGeometry args={[0.1]} />
            <meshBasicMaterial color="#fff" />
        </mesh>
      </group>

       {/* TV Stand - Widened to fit larger TV */}
       <group position={[0, 0.3, -4]}>
        <RoundedBox args={[3.8, 0.6, 1.0]} radius={0.05} smoothness={4} castShadow receiveShadow>
            <meshStandardMaterial color="#3e3e3e" roughness={0.5} />
        </RoundedBox>
       </group>

       {/* --- WALL ART (Decorations) - Made Smaller --- */}
      <group position={[4.9, 4, -2]} rotation={[0, -Math.PI/2, 0]}>
         {/* Frame */}
         <mesh position={[0, 0, 0]}>
            <boxGeometry args={[1.5, 1.1, 0.1]} />
            <meshStandardMaterial color="#111" />
         </mesh>
         {/* Canvas */}
         <mesh position={[0, 0, 0.06]}>
            <planeGeometry args={[1.3, 0.9]} />
            <meshStandardMaterial color="#ff6b6b" />
         </mesh>
         {/* Geometric Art */}
         <mesh position={[-0.25, 0.1, 0.07]}>
            <circleGeometry args={[0.25]} />
            <meshBasicMaterial color="#feca57" />
         </mesh>
         <mesh position={[0.25, -0.1, 0.07]} rotation={[0,0,0.5]}>
            <planeGeometry args={[0.4, 0.4]} />
            <meshBasicMaterial color="#48dbfb" />
         </mesh>
      </group>

      {/* Floating Shelves (Back Wall z=-5, next to TV) */}
      <group position={[3, 4, -4.9]}>
         <mesh>
            <boxGeometry args={[2, 0.1, 0.5]} />
            <meshStandardMaterial color="#5c4033" />
         </mesh>
         {/* Books */}
         <mesh position={[-0.6, 0.2, 0]}>
            <boxGeometry args={[0.2, 0.4, 0.3]} />
            <meshStandardMaterial color="#ff9f43" />
         </mesh>
         <mesh position={[-0.35, 0.25, 0]}>
            <boxGeometry args={[0.2, 0.5, 0.3]} />
            <meshStandardMaterial color="#54a0ff" />
         </mesh>
      </group>
      
      {/* Second Shelf */}
      <group position={[3, 5, -4.9]}>
         <mesh>
            <boxGeometry args={[2, 0.1, 0.5]} />
            <meshStandardMaterial color="#5c4033" />
         </mesh>
          {/* Plant Pot on Shelf */}
          <mesh position={[0.5, 0.2, 0]}>
            <cylinderGeometry args={[0.15, 0.1, 0.3]} />
            <meshStandardMaterial color="#fff" />
         </mesh>
         <mesh position={[0.5, 0.4, 0]}>
            <sphereGeometry args={[0.15]} />
            <meshStandardMaterial color="#10ac84" />
         </mesh>
      </group>

      {/* Large Floor Plant (Corner Left-Back) */}
      <group position={[-4, 0, -4]}>
         {/* Pot */}
         <mesh position={[0, 0.4, 0]} castShadow>
            <cylinderGeometry args={[0.4, 0.3, 0.8]} />
            <meshStandardMaterial color="#95a5a6" />
         </mesh>
         {/* Soil */}
         <mesh position={[0, 0.75, 0]} rotation={[-Math.PI/2, 0, 0]}>
            <circleGeometry args={[0.35]} />
            <meshStandardMaterial color="#3d2c1f" />
         </mesh>
         {/* Plant Stalk/Leaves */}
         <group position={[0, 0.8, 0]}>
             <mesh position={[0, 0.5, 0]} castShadow>
                 <capsuleGeometry args={[0.05, 1]} />
                 <meshStandardMaterial color="#27ae60" />
             </mesh>
             {/* Leaves */}
             <mesh position={[0.2, 0.8, 0]} rotation={[0, 0, -0.5]} castShadow>
                 <sphereGeometry args={[0.3, 16, 16]} scale={[1, 0.2, 1]} />
                 <meshStandardMaterial color="#2ecc71" />
             </mesh>
             <mesh position={[-0.2, 0.6, 0.2]} rotation={[0.2, 0, 0.5]} castShadow>
                 <sphereGeometry args={[0.3, 16, 16]} scale={[1, 0.2, 1]} />
                 <meshStandardMaterial color="#2ecc71" />
             </mesh>
              <mesh position={[0, 1.1, -0.2]} rotation={[-0.2, 0, 0]} castShadow>
                 <sphereGeometry args={[0.35, 16, 16]} scale={[1, 0.2, 1]} />
                 <meshStandardMaterial color="#2ecc71" />
             </mesh>
         </group>
      </group>
    </group>
  );
};