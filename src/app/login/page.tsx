"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email");
  
  const [step, setStep] = useState<"email" | "password" | "check-inbox">("email");
  const [email, setEmail] = useState(emailParam || "");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [emailParam]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 1. Rapidly check if user exists via custom RPC
      const { data: userExists, error: rpcError } = await supabase.rpc('check_user_exists', { lookup_email: email });
      
      if (rpcError) throw new Error("Connection error: " + rpcError.message);

      if (userExists) {
        // User is registered natively, route to password entry
        setStep("password");
        setLoading(false);
        return;
      }

      // 2. User does not exist! Swiftly scaffold their mock account to trigger the email link redirect
      const dummyPassword = crypto.randomUUID() + "A1!";
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email,
        password: dummyPassword,
        options: {
          emailRedirectTo: `${window.location.origin}/login/setup?email=${encodeURIComponent(email)}`,
        }
      });

      if (signUpError) throw new Error(signUpError.message);
      
      // If email confirmation is OFF, signUpData.session will exist immediately
      if (signUpData.session) {
        router.push(`/login/setup?email=${encodeURIComponent(email)}`);
        return;
      }
      
      setStep("check-inbox");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw new Error(signInError.message);
      
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .single();
        
      const targetRole = roleData?.role || "client";
      router.push(`/dashboard/${targetRole}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyItems: "center" }}>
      <div className="glass" style={{ margin: "4rem auto", padding: "3rem", borderRadius: "var(--radius-lg)", width: "100%", maxWidth: "450px" }}>
        
        {step === "email" && (
            <>
              <h2 style={{ textAlign: "center", marginBottom: "1rem", color: "var(--primary)" }}>Welcome Back</h2>
              <p style={{ textAlign: "center", marginBottom: "2rem", color: "var(--text-muted)", fontSize: "0.95rem" }}>Enter your email to sign in or create an account.</p>
              
              {error && <div style={{ backgroundColor: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "var(--radius-md)", marginBottom: "1rem", fontSize: "0.9rem" }}>{error}</div>}
              <form onSubmit={handleEmailSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.95rem", fontWeight: 500 }}>Email Address</label>
                  <input 
                    type="email" 
                    required 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com" 
                    style={{ padding: "12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", background: "var(--surface)" }} 
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ marginTop: "0.5rem" }} disabled={loading}>
                  {loading ? "Checking..." : "Continue"}
                </button>
              </form>
            </>
        )}

        {step === "password" && (
             <>
             <h2 style={{ textAlign: "center", marginBottom: "1rem", color: "var(--primary)" }}>Enter Password</h2>
             <p style={{ textAlign: "center", marginBottom: "2rem", color: "var(--text-muted)", fontSize: "0.95rem" }}>{email}</p>
             
             {error && <div style={{ backgroundColor: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "var(--radius-md)", marginBottom: "1rem", fontSize: "0.9rem" }}>{error}</div>}
             <form onSubmit={handlePasswordSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
               <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                 <input 
                   type="password" 
                   required 
                   value={password}
                   onChange={(e) => setPassword(e.target.value)}
                   placeholder="••••••••" 
                   style={{ padding: "12px", borderRadius: "var(--radius-md)", border: "1px solid var(--border)", background: "var(--surface)" }} 
                 />
               </div>
               <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
                 <button type="button" onClick={() => setStep("email")} className="btn-outline" style={{ flex: 1 }}>Back</button>
                 <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={loading}>
                   {loading ? "Authenticating..." : "Sign In"}
                 </button>
               </div>
             </form>
           </>
        )}

        {step === "check-inbox" && (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✉️</div>
              <h2 style={{ marginBottom: "1rem", color: "var(--primary)" }}>Check Your Inbox</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: 1.5, marginBottom: "2rem" }}>
                We&apos;ve sent a magic link to <strong>{email}</strong>. Click the link to confirm your account and set up your password.
              </p>
              <button onClick={() => setStep("email")} className="btn-outline" style={{ width: "100%" }}>
                Use a different email
              </button>
            </div>
        )}

      </div>
    </div>
  );
}

export default function Login() {
  return (
    <Suspense fallback={<div className="container" style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}
