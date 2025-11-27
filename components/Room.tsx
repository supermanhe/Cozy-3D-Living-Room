import React, { useMemo, useRef } from 'react';
import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoomProps {
  isNight: boolean;
}

const TwinklingStars = () => {
  const ref = useRef<THREE.Points>(null);

  const [positions, offsets] = useMemo(() => {
    const count = 50; 
    const pos = new Float32Array(count * 3);
    const off = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
        // Spread across the window view area
        // X: -4 to 4, Y: -3 to 3
        pos[i * 3] = (Math.random() - 0.5) * 8;     
        pos[i * 3 + 1] = (Math.random() - 0.5) * 6; 
        pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5; // slight depth variety
        
        off[i] = Math.random() * 100; // Random starting phase
    }
    return [pos, off];
  }, []);

  useFrame((state) => {
     if (ref.current && ref.current.material) {
         // Pass time to shader
         (ref.current.material as THREE.ShaderMaterial).uniforms.uTime.value = state.clock.elapsedTime;
     }
  });
  
  const shaderMaterial = useMemo(() => {
      return new THREE.ShaderMaterial({
          uniforms: {
              uTime: { value: 0 },
              uColor: { value: new THREE.Color('#ffffff') }
          },
          vertexShader: `
            attribute float aOffset;
            varying float vAlpha;
            uniform float uTime;
            
            void main() {
                vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                gl_PointSize = 60.0 / -mvPosition.z; 
                gl_Position = projectionMatrix * mvPosition;
                
                // Twinkle: Sine wave based on time + random offset
                // Range: 0.3 to 1.0 (never fully disappears)
                float twinkle = 0.65 + 0.35 * sin(uTime * 2.0 + aOffset);
                vAlpha = twinkle;
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            varying float vAlpha;
            
            void main() {
                // Circular particle
                vec2 coord = gl_PointCoord - vec2(0.5);
                float r = length(coord);
                if (r > 0.5) discard;
                
                // Soft glow edge
                float glow = 1.0 - (r * 2.0);
                glow = pow(glow, 1.5); 
                
                gl_FragColor = vec4(uColor, vAlpha * glow);
            }
          `,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending
      });
  }, []);

  return (
    <points ref={ref}>
        <bufferGeometry>
            <bufferAttribute 
                attach="attributes-position" 
                count={positions.length / 3} 
                array={positions} 
                itemSize={3} 
            />
            <bufferAttribute 
                attach="attributes-aOffset" 
                count={offsets.length} 
                array={offsets} 
                itemSize={1} 
            />
        </bufferGeometry>
        <primitive object={shaderMaterial} attach="material" />
    </points>
  )
};

// Shader for soft, natural glow gradient
const SoftGlowMaterial = ({ color, opacity = 1.0 }: { color: string, opacity?: number }) => {
    const material = useMemo(() => new THREE.ShaderMaterial({
        uniforms: {
            uColor: { value: new THREE.Color(color) },
            uOpacity: { value: opacity }
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 uColor;
            uniform float uOpacity;
            varying vec2 vUv;
            void main() {
                // Distance from center (0.5, 0.5)
                float dist = distance(vUv, vec2(0.5));
                // Soft gradient: 1.0 at center, fading to 0.0 at radius 0.5
                float alpha = smoothstep(0.5, 0.0, dist);
                // Exponential falloff for "glow" look
                alpha = pow(alpha, 2.0);
                
                gl_FragColor = vec4(uColor, alpha * uOpacity);
            }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending // Normal blending handles the fade better here than additive for the moon background
    }), [color, opacity]);

    return <primitive object={material} attach="material" />;
}

export const Room: React.FC<RoomProps> = ({ isNight }) => {
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#3d342b" roughness={0.8} />
      </mesh>

      {/* Baseboards (Skirting) */}
      <mesh position={[0, 0.25, -4.95]}>
         <boxGeometry args={[20, 0.5, 0.1]} />
         <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      {/* Offset left baseboard to -4.85 to avoid z-fighting with wall at -4.9 */}
      <mesh position={[-4.85, 0.25, 0]} rotation={[0, Math.PI/2, 0]}>
         <boxGeometry args={[20, 0.5, 0.1]} />
         <meshStandardMaterial color="#2a2a2a" />
      </mesh>
      <mesh position={[4.95, 0.25, 0]} rotation={[0, Math.PI/2, 0]}>
         <boxGeometry args={[20, 0.5, 0.1]} />
         <meshStandardMaterial color="#2a2a2a" />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 5, -5]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#d1c7b7" />
      </mesh>

      {/* Left Wall - Constructed with hole for window */}
      {/* Positioned at x=-5. Rotated Y=90 so Local X = Global Z. 
          Wall dimensions: 20 wide (Z), 10 high (Y).
          Window Hole Area: Y=[2.2, 5.8], Z=[-2.8, 2.8] (Global Z relative to wall center)
      */}
      <group position={[-5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
         {/* Bottom Part (Below window) - Y: 0 to 2.2 */}
         <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[20, 2.2, 0.2]} />
            <meshStandardMaterial color="#c4bbad" />
         </mesh>
         
         {/* Top Part (Above window) - Y: 5.8 to 10 */}
         <mesh position={[0, 7.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[20, 4.2, 0.2]} />
            <meshStandardMaterial color="#c4bbad" />
         </mesh>

         {/* Left Side (Back of room side) - Z: -10 to -2.8 */}
         <mesh position={[-6.4, 4, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 3.6, 0.2]} />
            <meshStandardMaterial color="#c4bbad" />
         </mesh>

         {/* Right Side (Front of room side) - Z: 2.8 to 10 */}
         <mesh position={[6.4, 4, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.2, 3.6, 0.2]} />
            <meshStandardMaterial color="#c4bbad" />
         </mesh>
      </group>
      
       {/* Right Wall */}
       <mesh position={[5, 5, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color="#c4bbad" />
      </mesh>

      {/* Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1]} receiveShadow>
        <circleGeometry args={[2.5, 64]} />
        <meshStandardMaterial color="#6e5c4f" roughness={1} />
      </mesh>

      {/* Window Group (Left Wall) */}
      <group position={[-4.9, 4, 0]} rotation={[0, Math.PI / 2, 0]}>
        
        {/* Frame Structure (Hollow) */}
        <group>
            {/* Top Bar */}
            <mesh position={[0, 1.9, 0]}>
                <boxGeometry args={[6, 0.2, 0.2]} />
                <meshStandardMaterial color="#222" />
            </mesh>
            {/* Bottom Bar */}
            <mesh position={[0, -1.9, 0]}>
                <boxGeometry args={[6, 0.2, 0.2]} />
                <meshStandardMaterial color="#222" />
            </mesh>
            {/* Left Bar */}
            <mesh position={[-2.9, 0, 0]}>
                <boxGeometry args={[0.2, 4, 0.2]} />
                <meshStandardMaterial color="#222" />
            </mesh>
            {/* Right Bar */}
            <mesh position={[2.9, 0, 0]}>
                <boxGeometry args={[0.2, 4, 0.2]} />
                <meshStandardMaterial color="#222" />
            </mesh>
            
             {/* Window Sill */}
             <mesh position={[0, -2, 0.2]}>
                <boxGeometry args={[6.4, 0.2, 0.4]} />
                <meshStandardMaterial color="#222" />
             </mesh>
        </group>

        {/* Outside View (Sky/Space) */}
        {/* Moved back to z=-1.0 (local) which is roughly x=-5.9 (global) 
            to sit behind the new solid wall geometry */}
        <group position={[0, 0, -1.0]}>
             {/* Sky Backdrop - Pushed back to Z=-0.5 to prevent z-fighting with celestial bodies */}
             <mesh position={[0, 0, -0.5]}>
                 <planeGeometry args={[10, 6]} />
                 <meshBasicMaterial color={isNight ? "#050b1a" : "#87CEEB"} toneMapped={false} />
             </mesh>
             
             {/* Celestial Bodies */}
             {isNight ? (
                 <group>
                    {/* Stars - Custom Static Twinkling Component - at Z=0 */}
                    <TwinklingStars />
                    
                    {/* Moon - Moved forward to Z=0.1 */}
                    <group position={[1.8, 1.2, 0.1]}>
                       <mesh>
                           <circleGeometry args={[0.4, 32]} />
                           <meshBasicMaterial color="#eef" toneMapped={false} />
                       </mesh>
                       {/* Glow - Using SoftGlowMaterial and PlaneGeometry for better UV mapping */}
                       <mesh position={[0, 0, -0.05]}>
                           <planeGeometry args={[2.5, 2.5]} />
                           <SoftGlowMaterial color="#aabbff" opacity={0.4} />
                       </mesh>
                    </group>
                 </group>
             ) : (
                 <group>
                    {/* Sun - Moved forward to Z=0.1 */}
                     <group position={[-1.5, 1.4, 0.1]}>
                       <mesh>
                           <circleGeometry args={[0.6, 32]} />
                           <meshBasicMaterial color="#ffdd44" />
                       </mesh>
                       {/* Glow */}
                       <mesh position={[0, 0, -0.05]}>
                           <planeGeometry args={[4.0, 4.0]} />
                           <SoftGlowMaterial color="#ffdd44" opacity={0.5} />
                       </mesh>
                    </group>
                 </group>
             )}
        </group>
        
        {/* Glass Pane - NO shadow casting to allow light through */}
        <mesh position={[0, 0, 0]} castShadow={false}>
            <planeGeometry args={[5.6, 3.6]} />
            <meshStandardMaterial 
                color={isNight ? "#88ccff" : "#ffffff"} 
                roughness={0.0}
                metalness={0.1}
                transparent
                opacity={0.1}
            />
        </mesh>

        {/* Window Bars (Muntins) & Blinds */}
        <group position={[0, 0, 0.02]}>
            {/* Original Cross Bars */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[5.6, 0.05, 0.05]} />
                <meshStandardMaterial color="#222" />
            </mesh>
            <mesh castShadow receiveShadow>
                <boxGeometry args={[0.05, 3.6, 0.05]} />
                <meshStandardMaterial color="#222" />
            </mesh>

            {/* Vertical Blinds - Creating the shadow pattern */}
            {Array.from({ length: 20 }).map((_, i) => (
                <mesh key={i} position={[-2.8 + (i * 0.29), 0, -0.05]} rotation={[0, Math.PI / 4, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.15, 3.6, 0.01]} />
                    <meshStandardMaterial color="#eee" side={2} transparent opacity={0.9} />
                </mesh>
            ))}
        </group>
      </group>

      {/* Door Group (Right Wall) */}
      <group position={[4.9, 2.5, 2]} rotation={[0, -Math.PI / 2, 0]}>
         {/* Frame */}
         <mesh position={[0, 0, 0]}>
            <boxGeometry args={[3, 5, 0.2]} />
            <meshStandardMaterial color="#4a3b32" />
         </mesh>
         {/* Door Panel */}
         <mesh position={[0, -0.1, 0.15]}>
            <boxGeometry args={[2.6, 4.6, 0.1]} />
            <meshStandardMaterial color="#5c4a3d" />
         </mesh>
         {/* Handle/Knob */}
         <mesh position={[-1, 0, 0.25]}>
            <sphereGeometry args={[0.1]} />
            <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
         </mesh>
      </group>
    </group>
  );
};