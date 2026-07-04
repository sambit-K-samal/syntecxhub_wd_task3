# Implementation Plan - Minimalist Employee Management System

Build a full-stack, minimalist Employee Management System using MongoDB, Express, React, and Node.js. The app will feature a sleek, premium, and highly responsive user interface with full CRUD capabilities.

---

## User Review Required

> [!NOTE]
> MongoDB is running as a local service on the machine, which we will use by default. The backend will fall back to an environment-configured `MONGODB_URI` if provided.

---

## Proposed Architecture

We will structure the project into two main directories:
1. `backend/`: A clean Node.js and Express REST API connecting to MongoDB via Mongoose.
2. `frontend/`: A modern, fast React application built with Vite and styled with custom premium Vanilla CSS.

```mermaid
graph TD
    Client[React Frontend - Port 5173] -->|API Requests| ExpressServer[Express Backend - Port 5000]
    ExpressServer -->|Queries / Mutations| MongoDB[(MongoDB Server - Port 27017)]
```

---

## Proposed Changes

### Backend Setup

We will create a Node.js server inside the `backend` folder:
- **`package.json`**: Dependencies (`express`, `mongoose`, `cors`, `dotenv`), devDependencies (`nodemon`).
- **`server.js`**: Core server setup, middleware, database connection, and routing.
- **`models/Employee.js`**: Mongoose model with fields:
  - `firstName` (String, required)
  - `lastName` (String, required)
  - `email` (String, required, unique, validated)
  - `phone` (String, validated)
  - `role` (String, required - e.g., Developer, Designer, Manager)
  - `department` (String, required - e.g., Engineering, Design, HR, Sales)
  - `salary` (Number, required, positive)
  - `status` (String, default: 'Active' - Active/On Leave/Suspended)
- **`routes/employees.js`**: CRUD endpoints:
  - `GET /api/employees` (Supports search/filter/sorting)
  - `GET /api/employees/:id`
  - `POST /api/employees` (With Express validation)
  - `PUT /api/employees/:id`
  - `DELETE /api/employees/:id`

#### [NEW] [package.json](file:///c:/Users/absol/Desktop/SambitInternship/backend/package.json)
#### [NEW] [server.js](file:///c:/Users/absol/Desktop/SambitInternship/backend/server.js)
#### [NEW] [Employee.js](file:///c:/Users/absol/Desktop/SambitInternship/backend/models/Employee.js)
#### [NEW] [employees.js](file:///c:/Users/absol/Desktop/SambitInternship/backend/routes/employees.js)

---

### Frontend Setup

We will create a React app using Vite:
- **Design Language**: Minimalist dark-mode/glassmorphic dashboard with a curated slate/indigo color palette, elegant micro-animations, and smooth slide-in panels for employee creation and editing.
- **Components**:
  - `Dashboard`: Main layout with stats cards (Total Employees, Avg Salary, Departments count) and core grid.
  - `EmployeeTable`: Premium interactive list view with inline action items, search, and filters.
  - `EmployeeModal`: Combined add/edit panel with smooth animations and robust validation.
  - `Toast`: Elegant notifications for operation outcomes (add/edit/delete success/error).
- **Core Files**:
  - `index.css`: Establishing the design token system (CSS custom properties, typography, layouts, utility classes, and transitions).

#### [NEW] [package.json](file:///c:/Users/absol/Desktop/SambitInternship/frontend/package.json)
#### [NEW] [index.css](file:///c:/Users/absol/Desktop/SambitInternship/frontend/src/index.css)
#### [NEW] [App.jsx](file:///c:/Users/absol/Desktop/SambitInternship/frontend/src/App.jsx)

---

### Root Configuration

A root-level configuration to start both servers concurrently.
- **`package.json`**: Root tasks to start backend and frontend concurrently.

#### [NEW] [package.json](file:///c:/Users/absol/Desktop/SambitInternship/package.json)

---

## Verification Plan

### Automated Verification
- Verify backend API endpoints using automated script tests or raw curl/fetch tests.
- Ensure Vite application builds correctly without type/lint errors.

### Manual & Interactive Verification
- Launch the full application locally.
- Use the **Browser tool** to interact with the application:
  1. Add a new employee, validating fields.
  2. Filter employees by department/role.
  3. Edit the employee's role/salary.
  4. Delete the employee and check if stats dynamically update.
  5. Inspect responsive layouts across screen sizes.
