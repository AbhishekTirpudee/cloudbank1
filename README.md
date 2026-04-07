# CloudBank - Full-Stack Banking Application

CloudBank is a modern, full-stack banking application featuring a React (Vite) frontend and a Spring Boot backend. This project provides a clean, editorial-style dashboard for managing transactions, transfers, and account balances.

## 🚀 Project Overview

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide Icons, Motion (Framer Motion).
- **Backend**: Spring Boot (Java), Maven.
- **Styling**: Modern, dark-themed editorial design with high-contrast accents.

---

## 🛠️ Local Setup Instructions (Windows + VS Code)

Follow these steps to get the application running on your local Windows machine.

### 1. Prerequisites

Ensure you have the following installed:
- **Node.js** (v18 or later): [Download here](https://nodejs.org/)
- **Java JDK** (v17 or later): [Download here](https://adoptium.net/)
- **Maven**: [Download here](https://maven.apache.org/download.cgi)
- **VS Code**: [Download here](https://code.visualstudio.com/)
- **VS Code Extensions**:
  - *Extension Pack for Java* (Microsoft)
  - *Spring Boot Extension Pack* (VMware)
  - *ESLint* and *Prettier* (for Frontend)

---

### 2. Frontend Setup (React + Vite)

1. Open your terminal (PowerShell or Command Prompt) in the **root directory** of the project.
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory (copy from `.env.example`):
   ```bash
   copy .env.example .env
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
5. The frontend will be available at `http://localhost:3000` (or the port shown in your terminal).

---

### 3. Backend Setup (Spring Boot)

1. Open a **new terminal** and navigate to the backend directory:
   ```bash
   cd spring-boot-backend
   ```
2. Build the project using Maven:
   ```bash
   mvn clean install
   ```
3. Run the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
4. The backend API will be available at `http://localhost:8080`.

---

## 📂 Project Structure

```text
├── src/                    # React Frontend Source
│   ├── components/         # UI Components (Layout, Dashboard, etc.)
│   ├── context/            # Auth and State Contexts
│   ├── pages/              # Application Pages
│   └── App.tsx             # Main React Entry
├── spring-boot-backend/    # Spring Boot Backend Source
│   ├── src/main/java/      # Java Source Code
│   └── pom.xml             # Maven Configuration
├── package.json            # Frontend Dependencies & Scripts
└── vite.config.ts          # Vite Configuration
```

---

## 🔧 Configuration & Environment Variables

### Frontend (.env)
- `VITE_API_URL`: The URL of your Spring Boot backend (default: `http://localhost:8080`).

### Backend (application.properties)
Located in `spring-boot-backend/src/main/resources/application.properties`.
- Configure your database connection (H2, MySQL, or PostgreSQL) here.

---

## 📝 Features

- **Dashboard**: Overview of balance and recent activity.
- **Transactions**: Full history of deposits, withdrawals, and transfers.
- **Transfers**: Send money to other accounts within the system.
- **Responsive Design**: Fully optimized for mobile and desktop views.
- **Modern UI**: Dark-themed aesthetic with vibrant orange accents.

---

## 🤝 Contributing

1. Fork the repository.
2. Create your feature branch (`git checkout -b feature/AmazingFeature`).
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4. Push to the branch (`git push origin feature/AmazingFeature`).
5. Open a Pull Request.

---

## ☁️ AWS EC2 Deployment & Security Group Config

When deploying CloudBank to an AWS EC2 instance (e.g., using Docker), you must configure your instance's **Security Group** to allow external traffic to reach your containerized application.

### Required Security Group Inbound Rules
Configure the following **Inbound Rules** for your EC2 Security Group through the AWS Management Console:

| Type       | Protocol | Port Range | Source      | Description |
|------------|----------|------------|-------------|-------------|
| **SSH**    | TCP      | `22`       | `My IP`     | Allows SSH access to manage the instance. (Recommended: Avoid `0.0.0.0/0` for security). |
| **HTTP**   | TCP      | `80`       | `0.0.0.0/0` | Allows standard incoming web traffic for your frontend UI. |
| **HTTPS**  | TCP      | `443`      | `0.0.0.0/0` | Allows secure incoming web traffic if using SSL. |
| **Custom** | TCP      | `8080`     | `0.0.0.0/0` | (Alternative) If your Spring Boot API needs direct external access and isn't behind a reverse proxy. |
| **Custom** | TCP      | `3000`     | `0.0.0.0/0` | (Alternative) Only needed if you run React directly on port 3000 without Docker/Nginx. |

*Note: For **Outbound rules**, keep the default configuration (`All traffic`, `All ports`, `0.0.0.0/0`) so the instance can download updates, Docker images, and dependencies.*
