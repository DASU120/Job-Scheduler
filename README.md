# Job Scheduler – Full Stack Application

A full-stack job scheduling application that allows users to create, manage, execute, and track background jobs with priority handling and webhook notifications. The system includes a responsive dashboard, status-based filtering, and simulated job execution with real-time updates.

---

## 🚀 Features

- **Job Creation**
  - Create background jobs with different task types and priority levels.
- **Dashboard View**
  - View all jobs in a responsive table with clear status indicators.
- **Filtering & Sorting**
  - Filter jobs by status (Pending, Running, Completed) and priority (Low, Medium, High).
- **Manual Job Execution**
  - Run jobs manually with real-time status transitions.
- **Webhook Integration**
  - Automatically triggers a webhook when a job completes.
- **Job Details View**
  - View complete job information, including payload and execution status.
- **Validation & Error Handling**
  - Robust form validation and centralized error handling.
- **Responsive UI**
  - Clean, modern interface optimized for all screen sizes.

---

## 🛠️ Tech Stack

### Frontend
- React.js (v18)
- React Router (v6)
- Tailwind CSS
- Axios
- React Toastify

### Backend
- Node.js (v18+)
- Express.js
- SQLite
- Axios (for webhook calls)

### Development Tools
- npm
- React Scripts
- Nodemon (backend hot-reloading)

---

## 📋 Prerequisites

- Node.js v18+
- npm v9+

---

## ⚙️ Installation & Setup

### 1. Backend Setup

```bash
cd backend
npm install

### 1. frontend Setup
cd frontend
npm install
npm start

---

### 🔔 Testing Webhooks

Visit https://webhook.site

Copy your unique webhook URL

Paste it into the backend .env file

Create and run a job

Verify the webhook payload received on webhook.site


---

### Acknowledgements
- This project was developed as a full-stack assignment. I acknowledge receiving significant assistance from AI tools to:

- Implement the job scheduling system architecture
- Debug technical issues across frontend, backend, and database
- Create a user-friendly interface with intuitive forms instead of raw JSON input
- Ensure proper error handling and webhook integration
- Understand and apply full-stack development best practices
- While AI assistance was instrumental in overcoming technical challenges, I have thoroughly reviewed and understood all code implementations    and can explain the design decisions and technical details.