"use client";

import { useEffect, useState, useCallback } from "react";
import styles from "./AppointmentsTable.module.css";
import { createClient } from "@/utils/supabase/client";

interface Appointment {
  id: string;
  patient_name: string;
  patient_email: string;
  phone: string;
  preferred_date: string;
  preferred_time: string;
  reason: string;
  status: "pending" | "confirmed" | "cancelled";
  user_id: string | null;
  created_at: string;
}

export default function AppointmentsTable({ role }: { role: string }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const supabase = createClient();

  const fetchAppointments = useCallback(async () => {
    setFetchError(null);
    // Row Level Security (RLS) handles filtering. Admin/Staff get all, patients get their own (by ID or Email).
    const { data, error } = await supabase
      .from("appointments")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setFetchError(error.message);
    } else if (data) {
      setAppointments(data as Appointment[]);
    }
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    const claimAndFetch = async () => {
      setLoading(true);
      
      // Auto-claim appointments: link any anonymous bookings with this email to the current user
      const { data: { user } } = await supabase.auth.getUser();
      if (user && role === "client") {
        await supabase
          .from("appointments")
          .update({ user_id: user.id })
          .eq("patient_email", user.email)
          .is("user_id", null);
      }
      
      await fetchAppointments();
    };
    
    claimAndFetch();
  }, [role, supabase, fetchAppointments]);


  const handleManage = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "pending" ? "confirmed" : (currentStatus === "confirmed" ? "cancelled" : "pending");
    const { error } = await supabase.from("appointments").update({ status: nextStatus }).eq("id", id);
    if (!error) {
      fetchAppointments();
    } else {
      alert("Error updating status: " + error.message);
    }
  };

  if (loading) return <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>Loading records...</div>;

  if (fetchError) return <div style={{ padding: "2rem", textAlign: "center", color: "#b91c1c", background: "#fee2e2", borderRadius: "var(--radius-md)" }}>Database Error: {fetchError}</div>;

  if (appointments.length === 0) return <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)", background: "var(--surface)", borderRadius: "var(--radius-md)" }}>No appointments safely found in dashboard.</div>;

  return (
    <div className={styles.tableWrapper}>
      {/* Desktop Table View */}
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Date</th>
            <th>Time</th>
            <th>Reason</th>
            <th>Status</th>
            {(role === "receptionist" || role === "admin" || role === "doctor") && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {appointments.map((apt) => (
            <tr key={apt.id}>
              <td className={styles.fw500}>
                {apt.patient_name}
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: "normal" }}>{apt.phone}</div>
              </td>
              <td>{apt.preferred_date}</td>
              <td>{apt.preferred_time}</td>
              <td>{apt.reason}</td>
              <td>
                <span className={`${styles.badge} ${styles[apt.status]}`}>
                  {apt.status}
                </span>
              </td>
              {(role === "receptionist" || role === "admin" || role === "doctor") && (
                <td>
                  <button onClick={() => handleManage(apt.id, apt.status)} className={styles.actionBtn}>
                    Toggle Status
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile Card View */}
      <div className={styles.mobileCards}>
        {appointments.map((apt) => (
          <div key={apt.id} className={`${styles.appointmentCard} glass`}>
            <div className={styles.cardHeader}>
              <div>
                <div className={styles.fw500} style={{ fontSize: "1.1rem" }}>{apt.patient_name}</div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{apt.phone}</div>
              </div>
              <span className={`${styles.badge} ${styles[apt.status]}`}>
                {apt.status}
              </span>
            </div>
            
            <div className={styles.cardInfo}>
              <div className={styles.infoLine}>
                <span className={styles.infoLabel}>Date:</span>
                <span>{apt.preferred_date}</span>
              </div>
              <div className={styles.infoLine}>
                <span className={styles.infoLabel}>Time:</span>
                <span>{apt.preferred_time}</span>
              </div>
              <div className={styles.infoLine}>
                <span className={styles.infoLabel}>Reason:</span>
                <span>{apt.reason}</span>
              </div>
            </div>

            {(role === "receptionist" || role === "admin" || role === "doctor") && (
              <button onClick={() => handleManage(apt.id, apt.status)} className={styles.cardActionBtn}>
                Update Appointment Status
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
