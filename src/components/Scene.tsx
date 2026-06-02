/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { 
  OrbitControls, 
  Environment, 
  Icosahedron, 
  Float, 
  Torus, 
  MeshDistortMaterial, 
  Sparkles,
  Sphere
} from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useRef, useState, useEffect, Suspense } from "react";
import { useTheme } from "next-themes"; // Import next-themes
import * as THREE from "three";

// --- The Core AI Intelligence Node ---
// UPGRADE: Now accepts `isDark` to dynamically swap WebGL Hex Colors!
function NeuralBrain({ isDark }: { isDark: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const shellRef = useRef<THREE.Mesh>(null);
  
  const [hovered, setHovered] = useState(false);
  const { pointer } = useThree();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Smooth Mouse Tracking (Parallax)
    if (groupRef.current) {
      const targetX = (pointer.x * Math.PI) / 6;
      const targetY = (pointer.y * Math.PI) / 6;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetX, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -targetY, 0.05);
      
      // Expand when hovered (Simulating active inference)
      const targetScale = hovered ? 1.15 : 1;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }

    // Core Rotation
    if (coreRef.current) coreRef.current.rotation.y = time * 0.4;
    if (shellRef.current) shellRef.current.rotation.z = time * -0.2;
  });

  return (
    <group ref={groupRef}>
      <Float speed={2.5} rotationIntensity={1} floatIntensity={1.5}>
        
        {/* The Central Quantum Processor */}
        <Icosahedron 
          ref={coreRef} 
          args={[1, 15]} 
          onPointerOver={() => { setHovered(true); document.body.style.cursor = 'crosshair'; }}
          onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
        >
          <MeshDistortMaterial
            // Dynamic WebGL Colors based on next-themes context
            color={hovered ? (isDark ? "#00f2ff" : "#0ea5e9") : (isDark ? "#4f46e5" : "#3b82f6")}
            emissive={hovered ? (isDark ? "#00f2ff" : "#38bdf8") : (isDark ? "#312e81" : "#93c5fd")}
            emissiveIntensity={hovered ? 2.5 : (isDark ? 1.2 : 0.8)}
            speed={hovered ? 6 : 2}
            distort={0.4}
            radius={1}
            metalness={0.9}
            roughness={0.1}
          />
        </Icosahedron>

        {/* Hidden Layer Wireframes (Deep Learning Visual) */}
        <Sphere ref={shellRef} args={[1.5, 16, 16]}>
          <meshStandardMaterial 
            color={isDark ? "#8b5cf6" : "#6366f1"} 
            wireframe 
            transparent 
            opacity={isDark ? 0.15 : 0.25} 
          />
        </Sphere>
      </Float>

      {/* Holographic Data Scanning Rings */}
      <Torus args={[2.2, 0.005, 16, 100]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color={isDark ? "#22d3ee" : "#0ea5e9"} transparent opacity={0.4} />
      </Torus>
      <Torus args={[2.8, 0.005, 16, 100]} rotation={[0, Math.PI / 3, 0]}>
        <meshBasicMaterial color={isDark ? "#a855f7" : "#8b5cf6"} transparent opacity={0.2} />
      </Torus>
    </group>
  );
}

// --- Data Swarm (Simulating ML Training Data) ---
function MLDataStream({ isDark }: { isDark: boolean }) {
  return (
    <group>
      {/* Active Inference Particles */}
      <Sparkles 
        count={150} scale={12} size={1.5} speed={0.8} 
        color={isDark ? "#22d3ee" : "#0ea5e9"} 
        opacity={isDark ? 0.6 : 0.8} 
      />
      {/* Background Latent Space */}
      <Sparkles 
        count={100} scale={15} size={2.5} speed={0.2} 
        color={isDark ? "#a855f7" : "#8b5cf6"} 
        opacity={isDark ? 0.3 : 0.5} 
      />
    </group>
  );
}

// --- Main Export ---
export default function Scene() {
  const [isMounted, setIsMounted] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  // Determine the active theme state to pass into the WebGL Canvas
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="w-full h-full absolute inset-0 bg-transparent pointer-events-none transition-colors duration-300">
      <Canvas 
        dpr={[1, 1.5]} 
        // Disable default antialias because the EffectComposer handles it. 
        gl={{ alpha: true, antialias: false }}
        camera={{ position: [0, 0, 8], fov: 45 }}
        style={{ pointerEvents: 'auto' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={isDark ? 0.2 : 0.8} />
          <pointLight position={[10, 10, 10]} intensity={1.5} color={isDark ? "#4f46e5" : "#3b82f6"} />
          <pointLight position={[-10, -10, -10]} intensity={1} color={isDark ? "#06b6d4" : "#8b5cf6"} />
          
          {/* Automatically adjust environment lighting intensity based on theme */}
          <Environment preset={isDark ? "night" : "city"} backgroundBlurriness={0} />
          
          <NeuralBrain isDark={isDark} />
          <MLDataStream isDark={isDark} />

          {/* 3. CRITICAL FIX: disableNormalPass stops the alpha reading crash */}
          <EffectComposer enableNormalPass multisampling={0}>
            <Bloom 
              mipmapBlur 
              intensity={isDark ? 1.5 : 0.8} // Subtler bloom in light mode
              luminanceThreshold={isDark ? 0.4 : 0.8} 
              luminanceSmoothing={0.9}
            />
          </EffectComposer>

          {/* Restricted camera so user doesn't break the layout */}
          <OrbitControls 
            enableZoom={false} 
            enablePan={false} 
            minPolarAngle={Math.PI / 2.5} 
            maxPolarAngle={Math.PI / 1.5} 
          />
        </Suspense>
      </Canvas>
    </div>
  );
}