import AppointmentsTable from "@/components/appointments/AppointmentsTable";
import AppointmentForm from "@/components/appointments/AppointmentForm";

export default async function Dashboard({ params }: { params: Promise<{ role: string }> }) {
  const { role } = await params;

  // Basic role formatting
  const formattedRole = role.charAt(0).toUpperCase() + role.slice(1);

  return (
    <div className="container section-padding">
      <header style={{ 
        marginBottom: "3rem", 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "flex-start",
        flexWrap: "wrap",
        gap: "1.5rem"
      }}>
        <div style={{ flex: "1 1 300px" }}>
          <h1 style={{ color: "var(--primary)", marginBottom: "0.5rem", fontSize: "1.75rem" }}>{formattedRole} Portal</h1>
          <p style={{ color: "var(--text-muted)" }}>Welcome to your personal dashboard.</p>
        </div>
        <div style={{ display: "flex", gap: "1rem" }}>
          <div style={{ padding: "8px 16px", background: "var(--surface)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", fontSize: "0.9rem", whiteSpace: "nowrap" }}>
            Status: <span style={{ color: "green", fontWeight: 600 }}>Active</span>
          </div>
        </div>
      </header>

      <div style={{ display: "grid", gap: "2rem" }}>
        {role === "client" && (
          <>
            <section>
              <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>Your Appointments</h2>
              <AppointmentsTable role={role} />
            </section>
            <section style={{ marginTop: "2rem" }}>
              <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>Request New Appointment</h2>
              <AppointmentForm />
            </section>
          </>
        )}

        {(role === "receptionist" || role === "admin" || role === "doctor") && (
          <section>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.5rem" }}>All Clinic Appointments</h2>
              <button className="btn-primary" style={{ padding: "8px 16px", fontSize: "0.9rem" }}>+ Add Walk-in</button>
            </div>
            <AppointmentsTable role={role} />
          </section>
        )}

        {role === "admin" && (
          <section style={{ marginTop: "2rem" }}>
            <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>Clinic Overview</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem" }}>
              <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius-md)", textAlign: "center" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", textTransform: "uppercase" }}>Today's Revenue</p>
                <p style={{ fontSize: "2rem", fontWeight: 700, color: "var(--primary)" }}>$1,240</p>
              </div>
              <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius-md)", textAlign: "center" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", textTransform: "uppercase" }}>Total Patients</p>
                <p style={{ fontSize: "2rem", fontWeight: 700, color: "var(--secondary)" }}>83</p>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
