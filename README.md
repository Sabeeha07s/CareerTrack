# CareerTrack – Job & Internship Application Tracker

CareerTrack is a MERN stack web application that helps users organize and track their job and internship applications in one place.

## Features

- **Dashboard:** View total applications and application status statistics.
- **Add Applications:** Save company name, job role, application status, and date.
- **Edit Applications:** Update existing application details.
- **Delete Applications:** Remove applications when they are no longer needed.
- **Search:** Find applications by company name or job role.
- **Filter:** Filter applications by status.
- **Validation:** Prevent submission when required fields are empty.
- **Database Storage:** Store application records in MongoDB.

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB Atlas

## Project Structure

```text
CareerTrack/
├── backend/
│   ├── models/
│   │   └── Application.js
│   ├── index.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
├── package.json
└── package-lock.json
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Sabeeha07s/CareerTrack.git
cd CareerTrack
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder and add your MongoDB connection string:

```env
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
node index.js
```

### 3. Set up the frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Application Status Options

- Applied
- Interview
- Selected
- Rejected

## Future Improvements

- User authentication and individual accounts.
- Application reminders and notifications.
- Advanced analytics and reporting.

## Author

Developed as a MERN Stack project for managing job and internship applications.
