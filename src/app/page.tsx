import Hero from "@/components/hero/Hero";
import AppointmentForm from "@/components/appointments/AppointmentForm";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <Hero />
      
      <section id="about" className="container section-padding">
        <div className="responsive-grid">
          <div>
            <h2 style={{ fontSize: "2.5rem", color: "var(--primary)", marginBottom: "1.5rem" }}>Why Choose Us?</h2>
            <p style={{ color: "var(--text-muted)", lineHeight: 1.8, marginBottom: "2rem", fontSize: "1.1rem" }}>
              At Vedanta Dental Clinic, we use state-of-the-art technology to bring you painless, high-quality dental care. Led by Dr. Mayank Nagpal, our clinic is designed to be a relaxing environment where your comfort is always our first priority.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
              <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius-md)", flex: 1, display: "flex", flexDirection: "column" }}>
                <h3 style={{ marginBottom: "0.5rem", color: "var(--text-main)" }}>Expert Care</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Advanced implants and facial aesthetics.</p>
              </div>
              <div className="glass" style={{ padding: "1.5rem", borderRadius: "var(--radius-md)", flex: 1, display: "flex", flexDirection: "column" }}>
                <h3 style={{ marginBottom: "0.5rem", color: "var(--text-main)" }}>Comfort First</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Pain-free experiences tailored for you.</p>
              </div>
            </div>
          </div>
          <div className="responsive-image-container">
            <Image 
              src="/images/clinic_interior.png" 
              alt="Clean modern dental clinic interior" 
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
        </div>
      </section>

      <section style={{ background: "var(--surface)" }} className="section-padding">
        <div className="container responsive-grid">
          <div className="responsive-image-container" style={{ height: "400px" }}>
            <Image 
              src="/images/dr_mayank_nagpal.png" 
              alt="Dr. Mayank Nagpal, lead dentist at Vedanta Dental Clinic" 
              fill
              style={{ objectFit: "cover" }}
            />
          </div>
          <div>
            <h2 style={{ fontSize: "2.5rem", color: "var(--primary)", marginBottom: "1.5rem" }}>Meet Dr. Mayank Nagpal</h2>
            <p style={{ color: "var(--text-muted)", lineHeight: 1.8, marginBottom: "2rem", fontSize: "1.1rem" }}>
              Dr. Mayank Nagpal is the lead dentist at Vedanta Dental Clinic in Gurugram, Haryana. He is dedicated to providing painless, top-tier treatments to address all your dental needs. Under one roof, we offer comprehensive services including Smile Makeovers, Aligners, Braces (Orthodontics), Full Mouth Implants, Root Canals, Teeth Reshaping, Apicoectomy, Capping, Dental Bridges, Veneers, Dentures, Gums Surgery & Treatment (pyorrhoea), Wisdom Tooth Removal, Laser Dentistry, Post and Core, and Teeth Cleaning/Fillings.
            </p>
          </div>
        </div>
      </section>

      <section id="book" className="container section-padding" style={{ paddingBottom: "8rem", marginTop: "4rem" }}>
        <h2 style={{ fontSize: "2.5rem", textAlign: "center", color: "var(--primary)", marginBottom: "3rem" }}>Request an Appointment</h2>
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <AppointmentForm />
        </div>
      </section>
    </>
  );
}
