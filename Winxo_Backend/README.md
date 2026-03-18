<div align="center">
  <img src="public/images/logo%20winxo.png" alt="Winxo Logo" width="180"/>
  
  # 🚀 Winxo Group - Services Stations Dashboard

  *A comprehensive, modern management platform for tracking service stations, payment terminals (TPEs), and technical equipment deployment.*

  [![Laravel](https://img.shields.io/badge/Laravel-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
  [![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
  [![Inertia.js](https://img.shields.io/badge/Inertia.js-9553E9?style=for-the-badge&logo=Inertia&logoColor=white)](https://inertiajs.com/)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com)

</div>

<hr/>

## ✨ Overview

The **Services Stations Dashboard** is the central nervous system for managing technical operations across the entire Winxo station network. It streamlines equipment assignments, tracking, and operational statuses while providing interactive insights and automated document generation.

Designed with a premium tech aesthetic, the project features a custom-built, unified UI using React and Tailwind CSS, backed by a robust Laravel 12 API.

---

## 📸 Screenshots

### 📊 Interactive Dashboard & Station List
*View real-time analytic charts and manage station statuses, types, and equipment counts via a dynamic data grid.*
![Dashboard Overview](public/screenshots/dashboard.png)

### 💳 Equipment Tracking (TPEs)
*Granular tracking for specific hardware models like Android & Veriphone payment terminals, displaying linked station data.*
![TPEs Table](public/screenshots/tpes.png)

### 🚚 Delivery & Forms (Formulaires)
*Manage the entire lifecycle of equipment logistics smoothly.*
![Formulaires](public/screenshots/formulaires.png)

### 🔄 Hardware Transfers
*Dedicated workflows to transfer items securely from one location or status to another.*
![Transfers](public/screenshots/transferts.png)

---

## 🛠 Features

- **Centralized Station Database**: Add, modify, and delete service station records with robust SAP and operator linkage.
- **Hardware Integration**: Dedicated data models and views for **TPEs**, **SIMs**, **Onduleurs**, **Fusions**, and **Socles**.
- **Real-Time Analytics**: Built-in Pie and Bar charts (powered by `@mui/x-charts`) for visualizing active vs inactive stations and Android vs Veriphone terminals.
- **Automated Workflow Documents**: One-click generation of Excel sheets and Word (`.docx`) equipment receipts (Accusé de Réception).
- **Modern UI Edge**: Completely custom frontend utilizing shadcn-inspired components, buttery transitions, and custom brand palettes (`var(--navy)`, `var(--green)`, `var(--yellow)`, `var(--blue)`).
- **Responsive Layout**: Designed to provide an excellent experience across different screen sizes.

---

## 💻 Tech Stack

- **Backend**: [Laravel 12](https://laravel.com/) (PHP 8.2+)
- **Frontend Framework**: [React 18](https://reactjs.org/) via [Inertia.js v2](https://inertiajs.com/)
- **Styling**: [Tailwind CSS 3/4](https://tailwindcss.com/) with custom vanilla CSS tokens.
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Charts**: Material UI X-Charts (`@mui/x-charts`)
- **Document Rendering**: `phpoffice/phpword` & `phpoffice/phpspreadsheet`
- **Authentication**: Laravel Sanctum & session-based security.

---

## 🚀 Getting Started

### Prerequisites
- PHP 8.2 or higher
- Composer
- Node.js & npm (v20+)
- MySQL or compatible database

### Installation

1. **Clone the repository** (if applicable)
   ```bash
   git clone https://github.com/your-repo/winxo-backend.git
   cd winxo-backend
   ```

2. **Install PHP Dependencies**
   ```bash
   composer install
   ```

3. **Install Node Dependencies**
   ```bash
   npm install
   ```

4. **Environment Setup**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   *Make sure to update your `.env` file with the correct database credentials.*

5. **Run Migrations & Seeders**
   ```bash
   php artisan migrate --seed
   ```

6. **Start the Development Servers**
   Run the Laravel server and Vite frontend compiler concurrently:
   ```bash
   php artisan serve
   npm run dev
   ```

7. **Access the Application**
   Navigate to `http://localhost:8000` in your web browser. 

---

## 🔒 License
Proprietary - Winxo Group © 2026. All Rights Reserved.
