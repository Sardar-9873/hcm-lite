# HCM Lite — Human Capital Management System

A modern Human Capital Management (HCM) platform designed to simplify and streamline essential HR operations through a centralized system.

HCM Lite enables organizations to manage employees, monitor attendance, process leave requests, handle monthly payroll, and provide employees with secure access to their personal information and salary payslips.

## 🚀 Live Demo

- **Frontend:** https://hcm-lite-pi.vercel.app/
- **Backend API:** https://hcm-lite-3nbd.vercel.app/api
- **GitHub Repository:** https://github.com/Sardar-9873/hcm-lite

## ✨ Key Features

### 👥 Employee Management
- Create and manage employee profiles.
- Maintain employee information and employment details.
- Manage employee accounts and roles.
- Support different employment statuses.
- Allow HR and Admin to manage employee records according to their permissions.

### 🔐 Authentication & Authorization
- Secure authentication using JSON Web Tokens (JWT).
- Role-based access control for Admin, HR, and Employee.
- Protected frontend routes and backend API endpoints.
- First-time Admin setup workflow.
- HR account creation through Admin.
- Temporary credentials for newly created HR and Employee accounts.
- Mandatory password change on first login.
- Password hashing using bcrypt.
- Authenticated session persistence and logout functionality.

### 📅 Attendance Management
- Employee check-in and check-out.
- Track daily attendance records.
- Monitor attendance through the HR attendance board.
- Calculate attendance duration.
- Track attendance statuses, including half-day attendance.
- Maintain attendance history for payroll calculations.

### 📝 Leave Management
- Employees can submit leave requests.
- HR can review, approve, or reject leave applications.
- Track pending, approved, rejected, and cancelled requests.
- Require HR comments when approving or rejecting leave requests.
- Calculate unpaid leave deductions for payroll.

### 💰 Payroll Management
- Generate monthly payroll drafts.
- Calculate salary components and deductions.
- Calculate applicable income tax.
- Account for working days, absences, half-days, and unpaid leaves.
- Support payroll review and finalization.
- Admin-controlled payroll finalization.
- Lock finalized payroll runs to prevent accidental or unauthorized modifications.

### 📄 Employee Payslips
- Employees can access their own payslips.
- Generate and download payslips in PDF format.
- Display salary breakdowns and deductions.
- Restrict access to other employees' payslips.

### 🤖 AI Assistant
- Integrated AI-powered assistant using Google Gemini.
- Backend integration for AI requests.
- Supports HR-related queries and system information through AI-assisted functionality.

### 📊 Audit Logging
- Record important system activities.
- Track events such as password changes, leave decisions, and payroll finalization.
- Improve accountability and activity traceability.

### 📈 Role-Based Dashboards
- Dedicated dashboards for Admin, HR, and Employee.
- Display relevant information and statistics according to user roles.
- Provide role-specific navigation and functionality.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js 14, React |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcrypt |
| AI Integration | Google Gemini API |
| API Communication | Axios |
| Validation | Joi |
| PDF Generation | PDFKit |
| Deployment | Vercel |

## 👤 User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage administrative operations, create HR accounts, monitor system activities, and finalize payroll. |
| HR | Manage employees, monitor attendance, process leave requests, and prepare payroll drafts. |
| Employee | Access personal dashboard, attendance, leave applications, and salary payslips. |

## 📁 Project Structure

```text
hcm-lite/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── admin/
│   │   │   ├── employee/
│   │   │   ├── hr/
│   │   │   ├── login/
│   │   │   └── setup/
│   │   ├── components/
│   │   ├── context/
│   │   └── lib/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── utils/
│   ├── vercel.json
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sardar-9873/hcm-lite.git
cd hcm-lite
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=your_jwt_expiry
GEMINI_API_KEY=your_gemini_api_key
```

Make sure the environment variable names match the backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:3000
```

### 4. Initial Application Setup

On a fresh database, the application supports a first-time Admin setup workflow.

1. Open the setup page.
2. Create the initial Admin account.
3. Log in using the Admin credentials.
4. Admin can create HR accounts.
5. HR can create Employee accounts.
6. Newly created HR and Employee accounts are required to change their temporary passwords on first login.

**Note:** Never commit API keys, database credentials, JWT secrets, or other sensitive environment variables to GitHub.

## 🔒 Security

- JWT-based authentication.
- Role-based authorization.
- Protected frontend routes and backend APIs.
- Password hashing using bcrypt.
- Mandatory first-login password changes.
- Employee-specific payslip access restrictions.
- Admin-controlled payroll finalization.
- Finalized payroll locking.
- Backend validation for important operations.
- Audit logging for critical system activities.
- Environment-based configuration for sensitive credentials.

## 🎯 Project Objectives

HCM Lite aims to streamline essential HR operations by bringing employee management, attendance tracking, leave management, payroll processing, and employee self-service into one centralized platform.

The project focuses on practical business logic, secure API development, role-based workflows, database management, and real-world organizational requirements.

## 👨‍💻 Developer

**Sardar M. Sahal Shehzad**

Frontend & Backend Developer

- **GitHub:** https://github.com/Sardar-9873

---

**Built with dedication, continuous learning, and a focus on solving real-world problems.** 🚀
