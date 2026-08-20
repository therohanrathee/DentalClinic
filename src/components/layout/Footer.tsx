import { clinicConfig } from "@/config/clinic";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footerGrid}`}>
        <div className={styles.col}>
          <h3>{clinicConfig.name}</h3>
          <p>{clinicConfig.description}</p>
          <p className={styles.doctorName}>{clinicConfig.doctor}</p>
        </div>
        <div className={styles.col}>
          <h4>Contact & Info</h4>
          <p>
            {clinicConfig.mapLink ? (
              <a href={clinicConfig.mapLink} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "underline" }}>
                {clinicConfig.address}
              </a>
            ) : (
              clinicConfig.address
            )}
          </p>
          <p>Phone: {clinicConfig.contact.join(", ")}</p>
          {clinicConfig.email && <p>Email: <a href={`mailto:${clinicConfig.email}`} style={{ color: "inherit", textDecoration: "underline" }}>{clinicConfig.email}</a></p>}
          {clinicConfig.plusCode && <p>Plus Code: {clinicConfig.plusCode}</p>}
        </div>
        <div className={styles.col}>
          <h4>Hours</h4>
          <ul>
            {clinicConfig.hours.map((h, i) => (
              <li key={i}>
                <strong>{h.day}:</strong> {h.time}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={styles.bottomBar}>
        <div className="container">
          <p>&copy; {new Date().getFullYear()} {clinicConfig.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
