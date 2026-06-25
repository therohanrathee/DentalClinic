# Modern Dental Clinic 🦷

A high-fidelity, interactive web application for modern dental practices. Built with a focus on premium aesthetics, 3D interactivity, and seamless appointment management.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=threedotjs&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)

## ✨ Features

- **Interactive 3D Hero**: Immersive hero section featuring a 3D dental model that responds to mouse movement.
- **Anonymous Appointment Booking**: Patients can request appointments without a mandatory account, lowering the barrier to entry.
- **Smart Timeline UI**: A custom-built, interactive "Number Line" time picker for desktop, with high-fidelity native pickers for mobile devices.
- **Automatic Appointment Claiming**: New users automatically have their previous anonymous bookings linked to their account upon their first visit to the dashboard.
- **Role-Based Portals**: Dedicated interfaces for:
  - **Clients**: View booking history and profile details.
  - **Doctors/Staff**: Manage incoming requests and patient data.
  - **Admins**: Comprehensive clinic management.
- **Real-Time Authentication**: Reactive Navbar tracking session states with Supabase Auth.
- **Responsive & Premium Design**: Dark-mode primary aesthetic with glassmorphism and fluid animations.

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Vanilla CSS Modules.
- **Animations**: Framer Motion, Three.js (React Three Fiber).
- **Backend/Database**: Supabase (PostgreSQL, Auth, RLS).
- **Styling**: Modern CSS variables with Dark/Light mode support.

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/DentalClinic.git
   cd DentalClinic
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Setup**:
   Create a `.env.local` file based on `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase credentials:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SECRET_KEY`

4. **Database Configuration**:
   - Navigate to your Supabase SQL Editor.
   - Copy the contents of [`schema.sql`](./schema.sql) and execute it. This will set up the necessary tables (appointments, user_roles) and Row Level Security (RLS) policies.

5. **Run the development server**:
   ```bash
   npm run dev
   ```

## 🔐 Security & RLS

This project implements strict Row Level Security (RLS) on Supabase:
- **Anonymous Inserts**: Verified by email to prevent record spoofing.
- **Email-Based Viewing**: Authenticated users can see any appointment matching their verified email address.
- **Automatic Claiming**: A background process in the `AppointmentsTable` component merges anonymous bookings into the user's account ID upon their first dashboard visit.

## 📄 License

This project is proprietary and confidential. All rights reserved. See the [LICENSE](./LICENSE) file for details.

## 🎓 Credits & Attributions

- **3D Models**: Sourced from Sketchfab, provided by the **University of Dundee, School of Dentistry, Scotland** ([Website](http://dentistry.dundee.ac.uk/)).
