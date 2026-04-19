"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clinicConfig } from "@/config/clinic";
import { createClient } from "@/utils/supabase/client";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const [user, setUser] = useState<any>(null);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <nav className={`${styles.navbar} glass`}>
      <div className={`container ${styles.navContainer}`}>
        <Link href="/" className={styles.logo}>
          <span className={styles.logoText}>{clinicConfig.name}</span>
        </Link>
        <div className={styles.navLinks}>
          <Link href="/#about">About</Link>
          <Link href="/#services">Services</Link>
          <Link href="/#contact">Contact</Link>
        </div>
        <div className={styles.navActions}>
          {user ? (
            <button onClick={handleLogout} className="btn-outline">Logout</button>
          ) : (
            <Link href="/login" className="btn-outline">Login/SignUp</Link>
          )}
          <Link href="/#book" className="btn-primary">Book Appointment</Link>
        </div>
      </div>
    </nav>
  );
}
