import type { Metadata } from "next";
import { clinicConfig } from "@/config/clinic";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: `${clinicConfig.name} | ${clinicConfig.description}`,
  description: `Official Website for ${clinicConfig.name} under ${clinicConfig.doctor}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Navbar />
        <main style={{ minHeight: "calc(100vh - 200px)" }}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
