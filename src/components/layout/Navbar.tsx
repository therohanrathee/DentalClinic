"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { clinicConfig } from "@/config/clinic";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();

  useEffect(() => {
    const getUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        const { data: roleData } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .single();
        setRole(roleData?.role || "client");
      }
    };

    getUserData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        if (currentUser) {
          const { data: roleData } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", currentUser.id)
            .single();
          setRole(roleData?.role || "client");
        } else {
          setRole(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const isDashboardPage = pathname.startsWith("/dashboard");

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
            isDashboardPage ? (
              <button onClick={handleLogout} className="btn-outline">Logout</button>
            ) : (
              <Link href={`/dashboard/${role || 'client'}`} className="btn-outline">Profile</Link>
            )
          ) : (
            <Link href="/login" className="btn-outline">
              Login<span className={styles.hideMobile}> / SignUp</span>
            </Link>
          )}
          <Link href="/#book" className={`btn-primary ${styles.hideMobile}`}>
            Book Appointment
          </Link>
        </div>
      </div>
    </nav>
  );
}
