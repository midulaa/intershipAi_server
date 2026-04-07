# Internship Progress Tracker - Backend

A simple Node.js/Express backend API for tracking internship progress with goals and reports.

## Features

- User authentication (Manager/Intern roles)
- Goal management (create, assign, track)
- Report submission and review
- Weekly reminder cron job
- MongoDB integration

## Setup Instructions

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Setup MongoDB
- Install MongoDB locally or use MongoDB Atlas
- Update MONGODB_URI in .env file

### 3. Environment Variables
Create a `.env` file in the server directory:
```
MONGODB_URI=mongodb://localhost:27017/internship-tracker
PORT=5000
NODE_ENV=development
```

### 4. Start the Server
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Goals
- `POST /api/goals` - Create goal (Manager only)
- `GET /api/goals` - Get all goals (Manager only)
- `GET /api/goals/intern` - Get intern's goals (Intern only)
- `PUT /api/goals/:goalId` - Update goal status

### Reports
- `POST /api/reports` - Submit report (Intern only)
- `GET /api/reports` - Get all reports (Manager only)
- `GET /api/reports/intern` - Get intern's reports (Intern only)
- `PUT /api/reports/:reportId` - Update report status/feedback (Manager only)

### Users
- `GET /api/goals/users/interns` - Get all interns (Manager only)

## Authentication

Simple token-based authentication using user ID as token.
Include in headers: `Authorization: Bearer <user_id>`

## Database Models

### User
- name, email, password, role (manager/intern)

### WeeklyGoal
- title, description, deadline, assignedTo, createdBy, status

### Report
- goalId, internId, content, hoursWorked, status, feedback

## Cron Jobs

- Weekly reminder: Runs every Monday at 9:00 AM
- Logs reminder message to console

## Development

The server runs on `http://localhost:5000` by default.
Frontend should be configured to make API calls to this URL.