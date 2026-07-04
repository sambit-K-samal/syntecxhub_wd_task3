# Employee Hub 💼 - Full-Stack Employee Management System

Employee Hub is a modern, responsive, full-stack Employee Management System built using the **MERN** stack (MongoDB, Express, React, Node.js). It features a sleek, premium, bento-grid dashboard layout styled with custom vanilla CSS, providing robust CRUD capabilities, dynamic metrics visualization, database-wide insights, and advanced client-side sorting and filtering.

---

## 🏗️ Architecture Overview

The application is structured into two main, decoupled components:
1. **Backend API**: A Node.js and Express server connecting to MongoDB via Mongoose. It exposes a fully validated RESTful API with search, sort, and filter middleware support.
2. **Frontend client**: A React 19 single-page application built on Vite. It integrates Lucide-React icons and communicates asynchronously with the backend server.

```mermaid
graph TD
    Client[React Frontend - Port 5173] -->|HTTP REST Requests| Server[Express Backend - Port 5000]
    Server -->|Queries & Operations| MongoDB[(MongoDB Server - Port 27017)]
```

---

## ✨ Features

### 💻 Frontend (React + Vite)
- **Bento Grid Dashboard**: A modern visual grid interface containing key widgets.
  - **Dynamic Stats Block**: Computes real-time data from the directory:
    - *Total Headcount*: Total employee records.
    - *Average Salary*: The mean annual salary of all active records.
    - *Active Rate*: Percentage and fraction of employees currently active.
    - *Annual Payroll*: Total annual payroll burn rate.
  - **Interactive Departments Widget**: Displays headcount distribution across departments with visual color-coded progress bars. Clicking on any department filters the list automatically.
  - **Payroll Insights**: Extracts Monthly Burn, top department by headcount, and the highest-earning employee.
- **Advanced Directory Controller**:
  - Case-insensitive searching on first name, last name, email address, or job title.
  - Categorized filtering via dropdown selectors or the interactive department rows.
  - Multi-column sorting (sort by Name, Department, or Salary in ascending/descending order).
- **Smooth Drawer Forms**: A sliding panel modal to add/edit employees.
- **Client-Side Form Validation**: Real-time error handling for emails, phone structures, names, and salaries.
- **Toast Notification Engine**: Non-blocking toast notifications for CRUD feedback (e.g., successful additions, deletions, updates, and server connection failures).
- **Responsive Layouts**: Designed using modern CSS grids, flexboxes, and media queries to look premium on desktops, tablets, and mobile devices.

### ⚙️ Backend (Express + MongoDB)
- **Employee Schema**: Robust validation constraints, default statuses, and mongoose virtual getters.
- **Unique Validation**: Ensures email addresses are unique across all records with a friendly error return structure.
- **Global Error Handlers**: Intercepts CastErrors (invalid object IDs), ValidationError structures, and unexpected exceptions.
- **Filtering & Search Endpoints**: The database queries are optimized to support query filters (`search`, `role`, `department`, `status`, `sortBy`, `sortOrder`).

---

## 🛠️ Tech Stack

**Frontend:**
- [React 19](https://react.dev/) - Functional components & Hooks
- [Vite 8](https://vite.dev/) - Development server and bundling
- [Lucide React](https://lucide.dev/) - Vector icons
- Vanilla CSS - Custom variables, CSS Grid, animations, and transitions

**Backend:**
- [Node.js](https://nodejs.org/) - JS Runtime environment
- [Express.js](https://expressjs.com/) - Server framework
- [MongoDB](https://www.mongodb.com/) - NoSQL Document database
- [Mongoose](https://mongoosejs.com/) - ODM for MongoDB

---

## 📂 Directory Structure

```text
SambitInternship/
├── backend/                  # Express REST API
│   ├── models/
│   │   └── Employee.js       # Employee Mongoose Schema & validation rules
│   ├── routes/
│   │   └── employees.js      # CRUD route controllers & filter query logic
│   ├── .env                  # Port & MongoDB connection configuration
│   ├── server.js             # Main server entry & middleware declarations
│   └── package.json          # Node dependencies (cors, mongoose, dotenv)
│
├── frontend/                 # React Frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.css           # Additional layouts and animations styling
│   │   ├── App.jsx           # Core dashboard logic and rendering
│   │   ├── index.css         # Foundational styling, custom variables, and reset CSS
│   │   └── main.jsx          # React app mounting script
│   ├── index.html
│   ├── vite.config.js        # Vite configurations
│   └── package.json          # React, Vite, Lucide-React, and Oxlint configs
│
├── package.json              # Monorepo-level scripts for ease of dev
└── implementation_plan.md    # Pre-development roadmap
```

---

## 🚀 Getting Started

### Prerequisites
Make sure you have the following installed:
- [Node.js](https://nodejs.org/) (v18.x or above)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) (running locally on default port `27017`)

---

### Installation & Run Steps

Follow these simple steps to install dependencies and run both servers concurrently:

1. **Clone or navigate to the project directory:**
   ```bash
   cd SambitInternship
   ```

2. **Install all dependencies:**
   A root-level script has been configured to install dependencies in the root, frontend, and backend folders concurrently:
   ```bash
   npm run install-all
   ```

3. **Configure Environment Variables:**
   A `.env` template is configured inside the `backend` folder. Check that it matches your local setup:
   - File: `backend/.env`
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/employee_management
   ```

4. **Launch the development environments:**
   Run both the frontend client and backend server simultaneously using the root development script:
   ```bash
   npm run dev
   ```
   - **Backend Server** will run on: [http://localhost:5000](http://localhost:5000)
   - **Frontend Client** will run on: [http://localhost:5173](http://localhost:5173)

---

## 🔌 API Documentation

All routes are prefixed with `/api/employees`.

| Method | Endpoint | Description | Query Parameters / Body |
|:---|:---|:---|:---|
| **GET** | `/api/employees` | Retrieves list of all employees | Query options: `search`, `department`, `role`, `status`, `sortBy`, `sortOrder` |
| **GET** | `/api/employees/:id` | Retrieves a single employee record | Requires valid path param `id` |
| **POST** | `/api/employees` | Adds a new employee | Body: `firstName`, `lastName`, `email`, `phone`, `role`, `department`, `salary`, `status` |
| **PUT** | `/api/employees/:id` | Updates an existing employee | Body: Fields to modify (same as POST body) |
| **DELETE** | `/api/employees/:id` | Deletes an employee from database | Requires valid path param `id` |

---

## 🔐 Form Validation & Rules

The employee model has validations to maintain data consistency:
- **First & Last Name**: Must contain at least 2 characters. Trimmed of white spaces.
- **Email**: Must fit typical email regex structures (e.g., `user@domain.com`). Is saved in lowercase.
- **Phone**: Optional, but if provided, must match standard numeric or international telephone patterns.
- **Salary**: Must be a positive integer/float value.
- **Status**: Limited strictly to enum: `Active`, `On Leave`, or `Suspended`.
