import Hero from "@/components/hero/Hero";
import AppointmentForm from "@/components/appointments/AppointmentForm";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <Hero />
      
      <section id="about" className="container" style={{ padding: "6rem 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "4rem", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: "2.5rem", color: "var(--primary)", marginBottom: "1.5rem" }}>Why Choose Us?</h2>
            <p style={{ color: "var(--text-muted)", lineHeight: 1.8, marginBottom: "2rem", fontSize: "1.1rem" }}>
              At Sunrise Dental, we use state-of-the-art technology to bring you world-class aesthetic and orthodontic treatments for your smile. Led by Dr. Sunil, our clinic is designed to be a relaxing environment where your comfort is always our first priority.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
              <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius-md)" }}>
                <h3 style={{ marginBottom: "0.5rem", color: "var(--text-main)" }}>Expert Care</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Advanced implants and facial aesthetics.</p>
              </div>
              <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius-md)" }}>
                <h3 style={{ marginBottom: "0.5rem", color: "var(--text-main)" }}>Comfort First</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Pain-free experiences tailored for you.</p>
              </div>
            </div>
          </div>
          <div style={{ position: "relative", height: "500px", borderRadius: "var(--radius-lg)", overflow: "hidden", boxShadow: "0 20px 40px var(--shadow-color)" }}>
            <Image 
              src="/images/clinic_interior.png" 
              alt="Clean modern dental clinic interior" 
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
        </div>
      </section>

      <section style={{ padding: "4rem 0", background: "var(--surface)" }}>
        <div className="container" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "4rem", alignItems: "center" }}>
          <div style={{ position: "relative", height: "400px", borderRadius: "var(--radius-lg)", overflow: "hidden", boxShadow: "0 20px 40px var(--shadow-color)" }}>
            <Image 
              src="/images/dentist_patient.png" 
              alt="Friendly dentist with patient" 
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
          <div>
            <h2 style={{ fontSize: "2.5rem", color: "var(--primary)", marginBottom: "1.5rem" }}>Meet Dr. Sunil</h2>
            <p style={{ color: "var(--text-muted)", lineHeight: 1.8, marginBottom: "2rem", fontSize: "1.1rem" }}>
              With over a decade of experience in Orthodontics and Facial Aesthetics, Dr. Sunil provides comprehensive, compassionate care. Our team ensures that every visit leaves you with a confident, healthy smile.
            </p>
          </div>
        </div>
      </section>

      <section id="book" className="container" style={{ padding: "6rem 0 8rem 0" }}>
        <h2 style={{ fontSize: "2.5rem", textAlign: "center", color: "var(--primary)", marginBottom: "3rem" }}>Request an Appointment</h2>
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <AppointmentForm />
        </div>
      </section>
    </>
  );
}
