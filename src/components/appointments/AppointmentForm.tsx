"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./AppointmentForm.module.css";
import { createClient } from "@/utils/supabase/client";

export default function AppointmentForm() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const supabase = createClient();
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    date: "",
    time: "",
    reason: ""
  });

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setIsLoggedIn(true);
        setFormData(prev => ({ ...prev, email: user.email || "" }));
      }
    };
    checkUser();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");
    
    try {
      // Fetch user if they are logged in, but don't require it
      const { data: { user } } = await supabase.auth.getUser();
      
      // Perform database insertion
      const { error } = await supabase.from("appointments").insert({
        patient_name: formData.name,
        patient_email: formData.email,
        phone: formData.phone,
        preferred_date: formData.date,
        preferred_time: formData.time,
        reason: formData.reason,
        user_id: user?.id || null
      });
      
      if (error) throw new Error(error.message);
      
      setStatus("success");
    } catch (err: any) {
      setErrorMessage(err.message);
      setStatus("error");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  if (status === "success") {
    return (
      <div className={`${styles.formCard} glass`} style={{ textAlign: "center", padding: "4rem 2rem" }}>
        <h3 style={{ color: "var(--secondary)", marginBottom: "1rem", fontSize: "1.5rem" }}>Appointment Requested!</h3>
        <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>Our receptionist will contact you shortly to confirm the exact time.</p>
        
        {!isLoggedIn && (
          <div style={{ marginBottom: "2rem", padding: "1.5rem", background: "rgba(var(--primary-rgb), 0.05)", borderRadius: "var(--radius-md)", border: "1px dashed var(--primary)" }}>
            <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>Want to track your appointment?</p>
            <p style={{ fontSize: "0.85rem", marginBottom: "1rem", color: "var(--text-muted)" }}>Sign up now to view your booking history and status updates.</p>
            <Link href={`/login?email=${encodeURIComponent(formData.email)}`} className="btn-primary" style={{ display: "inline-block" }}>Sign Up Now</Link>
          </div>
        )}

        <button onClick={() => { setStatus("idle"); setFormData({ name: "", email: isLoggedIn ? formData.email : "", phone: "", date: "", time: "", reason: "" }); }} className="btn-outline">
          Book Another
        </button>
      </div>
    );
  }

  return (
    <form className={`${styles.formCard} glass`} onSubmit={handleSubmit}>
      {status === "error" && (
        <div style={{ backgroundColor: "#fee2e2", color: "#b91c1c", padding: "0.75rem", borderRadius: "var(--radius-sm)", marginBottom: "1.5rem", fontSize: "0.9rem" }}>
          {errorMessage}
        </div>
      )}
      <div className={styles.formGroup}>
        <label htmlFor="name">Full Name</label>
        <input type="text" id="name" required placeholder="John Doe" value={formData.name} onChange={handleChange} />
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="email">Email Address</label>
        <input 
          type="email" 
          id="email" 
          required 
          placeholder="john@example.com" 
          value={formData.email} 
          onChange={handleChange} 
          readOnly={isLoggedIn}
          style={isLoggedIn ? { opacity: 0.7, cursor: "not-allowed" } : {}}
        />
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="phone">Phone Number</label>
        <input type="tel" id="phone" required placeholder="+1 234 567 890" value={formData.phone} onChange={handleChange} />
      </div>
      <div className={styles.row}>
        <div className={styles.formGroup}>
          <label htmlFor="date">Preferred Date</label>
          <input type="date" id="date" required value={formData.date} onChange={handleChange} />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="time">Preferred Time</label>
          <select id="time" required value={formData.time} onChange={handleChange}>
            <option value="">Select Time</option>
            <option value="morning">Morning (9am - 12pm)</option>
            <option value="afternoon">Afternoon (1pm - 5pm)</option>
            <option value="evening">Evening (5pm - 8pm)</option>
          </select>
        </div>
      </div>
      <div className={styles.formGroup}>
        <label htmlFor="reason">Reason for Visit</label>
        <textarea id="reason" rows={3} placeholder="Briefly describe your issue or need..." value={formData.reason} onChange={handleChange}></textarea>
      </div>
      <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={status === "submitting"}>
        {status === "submitting" ? "Requesting..." : "Submit Request"}
      </button>
    </form>
  );
}
