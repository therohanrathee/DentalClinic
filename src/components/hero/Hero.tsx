"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { MolarModel } from "./Model";
import { clinicConfig } from "@/config/clinic";
import styles from "./Hero.module.css";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) setMounted(true);
    });
    return () => {
      active = false;
    };
  }, []);
  return (
    <section className={styles.heroSection}>
      <div className={`container ${styles.heroContainer}`}>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>
            Welcome to <span className={styles.highlight}>{clinicConfig.name}</span>
          </h1>
          <p className={styles.subtitle}>
            {clinicConfig.description} led by {clinicConfig.doctor}. Experience world-class dental care.
          </p>
          <div className={styles.actions}>
            <Link href="#book" className="btn-primary">Book Now</Link>
            <Link href="/login" className={`btn-outline ${styles.portalBtn}`}>Patient Portal</Link>
          </div>
        </div>
        
        <div className={styles.heroCanvas}>
          {mounted ? (
            <Canvas camera={{ position: [0, 0, 10], fov: 45 }}>
              <ambientLight intensity={0.5} />
              <directionalLight position={[10, 10, 5]} intensity={1} />
              <Environment preset="city" />
              <MolarModel targetSize={4.5} />
              <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
            </Canvas>
          ) : (
            <div className={styles.loader}>Loading 3D Engine...</div>
          )}
        </div>
      </div>
    </section>
  );
}
