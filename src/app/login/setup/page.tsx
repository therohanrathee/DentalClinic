"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

function PasswordSetupContent() {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";
  const supabase = createClient();

  useEffect(() => {
    // Check if the user is organically authenticated via the email confirmation #hash
    supabase.auth.getSession().then((res) => {
      const session = res.data?.session;
      if (!session) {
        setError("Your session link is missing or expired. Please close this window and request a new one.");
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
       if (event === 'SIGNED_IN' || event === 'PASSWORD_RECOVERY') {
         setError(null);
       }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase.auth]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password: password
      });

      if (updateError) throw new Error(updateError.message);
      
      // Setup successful, they are active and fully authorized now!
      router.push(`/dashboard/client`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyItems: "center" }}>
      <div className="glass" style={{ margin: "4rem auto", padding: "3rem", borderRadius: "var(--radius-lg)", width: "100%", maxWidth: "450px" }}>
        
         <h2 style={{ textAlign: "center", marginBottom: "1rem", color: "var(--primary)" }}>Create Password</h2>
         <p style={{ textAlign: "center", marginBottom: "2rem", color: "var(--text-muted)", fontSize: "0.95rem" }}>
            Finalize your account setup for <strong>{emailParam}</strong>
         </p>
         
         {error && <div style={{ backgroundColor: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "var(--radius-md)", marginBottom: "1rem", fontSize: "0.9rem" }}>{error}</div>}
         
         <form onSubmit={handleSetup} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
           <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
             <label style={{ fontSize: "0.95rem", fontWeight: 500 }}>New Secure Password</label>
             <input 
               type="password" 
               required 
               value={password}
               onChange={(e) => setPassword(e.target.value)}
               placeholder="••••••••" 
               style={{ padding: "12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", background: "var(--surface)" }} 
             />
           </div>
           <button type="submit" className="btn-primary" style={{ marginTop: "0.5rem" }} disabled={loading || !!error}>
             {loading ? "Saving..." : "Save & Continue"}
           </button>
         </form>

      </div>
    </div>
  );
}

export default function PasswordSetup() {
  return (
    <Suspense fallback={<div className="container" style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>Loading...</div>}>
      <PasswordSetupContent />
    </Suspense>
  );
}
