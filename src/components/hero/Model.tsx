"use client";

import { useGLTF, Center, ContactShadows } from "@react-three/drei";
import { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export function MolarModel({ targetSize = 6, ...props }) {
  const gltf = useGLTF("/models/molar.glb");
  const group = useRef<THREE.Group>(null);
  
  const baseRotationSpeed = 0.005;

  const scrollData = useRef({ lastY: 0, velocity: 0 });

  useEffect(() => {
    scrollData.current.lastY = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const deltaY = currentY - scrollData.current.lastY;
      scrollData.current.velocity += deltaY; 
      scrollData.current.lastY = currentY;
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useFrame((state, delta) => {
    if (group.current) {
      scrollData.current.velocity *= 0.9;
      
      let v = scrollData.current.velocity;
      if (isNaN(v)) v = 0;
      
      let addedSpeed = v * 0.001;
      
      const maxAddedSpeed = baseRotationSpeed * 3;
      if (addedSpeed > maxAddedSpeed) addedSpeed = maxAddedSpeed;
      if (addedSpeed < -maxAddedSpeed) addedSpeed = -maxAddedSpeed;
      
      group.current.rotation.y += (baseRotationSpeed + addedSpeed);
    }
  });

  // Calculate the bounding box from standard scale to prevent hot-reload memory bugs
  // Hard-scales the object to mathematically fit EXACTLY into `targetSize` units
  const finalScale = useMemo(() => {
    gltf.scene.scale.set(1, 1, 1);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    
    return maxDim > 0 ? (targetSize / maxDim) : 1;
  }, [gltf.scene, targetSize]);

  // Dynamically swap materials for Dark Mode to prevent dark-transparency bleed
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    
    const applyMaterial = (e: MediaQueryList | MediaQueryListEvent) => {
      const isLight = e.matches;
      
      gltf.scene.traverse((child: any) => {
        if (child.isMesh) {
          // Cache the original mathematically perfect material
          if (!child.userData.originalMaterial) {
            child.userData.originalMaterial = child.material;
          }
          
          if (!isLight) {
            // Apply intense premium clinical hologram effect in dark mode
            child.material = new THREE.MeshPhysicalMaterial({
              color: new THREE.Color('#0F52BA'),
              emissive: new THREE.Color('#3B82F6'),
              emissiveIntensity: 0.35,
              metalness: 0.6,
              roughness: 0.1,
              transparent: true,
              opacity: 0.4,
              depthWrite: false,
              clearcoat: 1.0,
              clearcoatRoughness: 0.2
            });
          } else {
            // Restore exact original layout in light mode
            child.material = child.userData.originalMaterial;
          }
        }
      });
    };

    applyMaterial(mediaQuery);
    mediaQuery.addEventListener('change', applyMaterial);
    
    return () => mediaQuery.removeEventListener('change', applyMaterial);
  }, [gltf.scene]);

  return (
    <>
      <group ref={group} {...props} dispose={null} position={[0, 0, 0]}>
        <Center>
          <primitive object={gltf.scene} scale={finalScale} rotation={[0, 0, Math.PI]} />
        </Center>
      </group>
      
      {/* By generating the ContactShadow relative to targetSize, it seamlessly expands and moves down precisely with the model */}
      <ContactShadows 
         position={[0, -(targetSize / 2) - 0.6, 0]} 
         opacity={0.5} 
         scale={targetSize * 4} 
         blur={3} 
         far={targetSize * 1.5} 
         frames={1} 
         resolution={1024} 
      />
    </>
  );
}

useGLTF.preload("/models/molar.glb");
