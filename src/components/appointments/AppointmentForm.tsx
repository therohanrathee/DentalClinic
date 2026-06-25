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
    const getInitialUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setIsLoggedIn(true);
        setFormData(prev => ({ ...prev, email: user.email || "" }));
      }
    };
    getInitialUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setIsLoggedIn(true);
        setFormData(prev => ({ ...prev, email: session.user.email || "" }));
      } else {
        setIsLoggedIn(false);
      }
    });

    return () => subscription.unsubscribe();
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
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : String(err));
      setStatus("error");
    }
  };

  const [hoverTime, setHoverTime] = useState<string | null>(null);
  const [indicatorPos, setIndicatorPos] = useState(0);

  const startHour = 7;
  const endHour = 23;
  const totalHours = endHour - startHour;

  const calculateTimeFromX = (x: number, width: number) => {
    const rawPercentage = Math.max(0, Math.min(1, x / width));
    const totalMinutes = totalHours * 60;
    
    // Still snap the minutes for the tooltip and selection logic
    const snappedMinutes = Math.round((rawPercentage * totalMinutes) / 30) * 30;
    const h = Math.floor(snappedMinutes / 60) + startHour;
    const m = snappedMinutes % 60;
    
    const displayH = h % 12 || 12;
    const ampm = h < 12 ? "AM" : "PM";
    const displayM = m === 0 ? "00" : "30";
    
    return {
      timeString: `${displayH}:${displayM} ${ampm}`,
      pos: rawPercentage * 100 // Visual position is now raw and fluid
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const { timeString, pos } = calculateTimeFromX(x, rect.width);
    setHoverTime(timeString);
    setIndicatorPos(pos);
  };

  const handleTimelineClick = () => {
    if (hoverTime) {
      setFormData(prev => ({ ...prev, time: hoverTime }));
    }
  };

  const getSelectionPos = () => {
    if (!formData.time) return 0;
    const [time, ampm] = formData.time.split(" ");
    const parts = time.split(":").map(Number);
    let h = parts[0];
    const m = parts[1];
    if (ampm === "PM" && h !== 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    
    const minutesSinceStart = (h - startHour) * 60 + m;
    return (minutesSinceStart / (totalHours * 60)) * 100;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const [timeFeedback, setTimeFeedback] = useState<string | null>(null);

  const handleMobileTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    
    const [hStr, m] = val.split(":");
    const h = parseInt(hStr);
    let finalH = h;
    let finalM = m;
    let feedback = null;

    if (h < startHour) {
      finalH = startHour;
      finalM = "00";
      feedback = "Earliest appointment is 7:00 AM";
    } else if (h >= endHour) {
      finalH = endHour;
      finalM = "00";
      feedback = "Latest appointment is 11:00 PM";
    }

    const ampm = finalH >= 12 ? "PM" : "AM";
    const displayH = finalH % 12 || 12;
    const timeString = `${displayH}:${finalM} ${ampm}`;
    
    setFormData(prev => ({ ...prev, time: timeString }));
    
    if (feedback) {
      setTimeFeedback(feedback);
      setTimeout(() => setTimeFeedback(null), 3000);
    }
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
        <input type="text" id="name" required placeholder="Rohan Rathee" value={formData.name} onChange={handleChange} />
      </div>
      <div className={styles.desktopRow}>
        <div className={styles.formGroup}>
          <label htmlFor="email">Email Address</label>
          <input 
            type="email" 
            id="email" 
            required 
            placeholder="yourname@example.com" 
            value={formData.email} 
            onChange={handleChange} 
            readOnly={isLoggedIn}
            style={isLoggedIn ? { opacity: 0.7, cursor: "not-allowed" } : {}}
          />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="phone">Phone Number</label>
          <input type="tel" id="phone" required placeholder="+91 92546 99990" value={formData.phone} onChange={handleChange} />
        </div>
      </div>

      <div className={styles.mobileRow}>
        <div className={styles.formGroup}>
          <label htmlFor="date">Preferred Date</label>
          <input type="date" id="date" required value={formData.date} onChange={handleChange} />
        </div>

        <div className={styles.formGroup} style={{ position: "relative" }}>
          <label>Preferred Time</label>
          
          {/* Desktop Timeline */}
          <div className={styles.timelineContainer}>
            <div 
              className={styles.timelineWrapper}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoverTime(null)}
              onClick={handleTimelineClick}
            >
              <div className={styles.timelineAxis}>
                {/* Ticks */}
                {Array.from({ length: totalHours + 1 }).map((_, i) => (
                  <div 
                    key={i} 
                    className={`${styles.tick} ${(i % 4 === 0 || i === totalHours) ? styles.tickMajor : ""}`}
                    style={{ left: `${(i / totalHours) * 100}%` }}
                  >
                    {(i % 4 === 0 || i === totalHours) && (
                      <span className={styles.tickLabel}>
                        {((i + startHour - 1) % 12 + 1)} {i + startHour < 12 ? "AM" : "PM"}
                      </span>
                    )}
                  </div>
                ))}
                
                {/* Selection Highlight */}
                <div 
                  className={styles.selectionLine} 
                  style={{ width: `${hoverTime ? indicatorPos : getSelectionPos()}%` }}
                />
                
                {/* Hover/Selection Indicator */}
                {(hoverTime || formData.time) && (
                  <div 
                    className={styles.hoverIndicator}
                    style={{ left: `${hoverTime ? indicatorPos : getSelectionPos()}%` }}
                  >
                    <div className={styles.timeTooltip}>{hoverTime || formData.time}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Native Picker */}
          <input 
            type="time" 
            id="time"
            min="07:00"
            max="23:00"
            step="1800"
            className={styles.nativeTimeInput}
            value={formData.time ? (function() {
              const [t, a] = formData.time.split(" ");
              const [h, m] = t.split(":");
              let hour = parseInt(h);
              if (a === "PM" && hour !== 12) hour += 12;
              if (a === "AM" && hour === 12) hour = 0;
              return `${hour.toString().padStart(2, '0')}:${m}`;
            })() : ""}
            onChange={handleMobileTimeChange}
          />
          {timeFeedback && (
            <div style={{ 
              position: "absolute", 
              top: "100%", 
              left: 0, 
              right: 0, 
              backgroundColor: "var(--primary)", 
              color: "white", 
              padding: "0.5rem", 
              borderRadius: "var(--radius-sm)", 
              fontSize: "0.8rem", 
              marginTop: "0.5rem",
              textAlign: "center",
              zIndex: 20,
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
            }}>
              {timeFeedback}
            </div>
          )}
        </div>
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="reason">Reason for Visit</label>
        <textarea id="reason" rows={3} placeholder="Briefly describe your issue or need..." value={formData.reason} onChange={handleChange}></textarea>
      </div>
      <button type="submit" className={`btn-primary ${styles.submitBtn}`} disabled={status === "submitting" || !formData.time}>
        {status === "submitting" ? "Requesting..." : "Submit Request"}
      </button>
    </form>
  );
}
