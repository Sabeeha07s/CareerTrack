# CareerTrack – Job & Internship Application Tracker

## 1. Project Description

CareerTrack is a MERN stack web application designed to help users manage and track their job and internship applications.

Users can create an account, log in, and maintain their own application records through a simple dashboard.

## 2. Features

- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- User-specific application records.
- Add new job and internship applications.
- Edit existing applications.
- Delete applications.
- Track application status:
  - Applied
  - Interview
  - Selected
  - Rejected
- Search applications by company name or job role.
- Filter applications by status.
- Dashboard statistics.
- MongoDB database persistence.
- Responsive user interface.

## 3. Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- bcryptjs
- JSON Web Token (JWT)
- dotenv
- CORS

## 4. Application Architecture

CareerTrack follows a client-server architecture.

1. **React frontend:** Displays the login, signup and application dashboard.
2. **Node.js and Express.js backend:** Handles authentication and application API requests.
3. **MongoDB:** Stores user accounts and application records.
4. **Mongoose:** Defines database models and manages database operations.
5. **JWT:** Provides token-based authentication for protected API routes.
6. **bcryptjs:** Hashes user passwords before storing them.

### Project Structure

```text
CareerTrack/
├── backend/
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── index.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── README.md
└── .gitignore
```

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB database
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/Sabeeha07s/CareerTrack.git
cd CareerTrack
```

### Step 2: Install backend dependencies

```bash
cd backend
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the backend directory.

Add the following configuration:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
PORT=5000
```

Use your own MongoDB connection string and a securely generated JWT secret.

Never upload your `.env` file to GitHub.

### Step 4: Start the backend

From the backend directory, run:

```bash
node index.js
```

The backend runs at:

`http://localhost:5000`

### Step 5: Install frontend dependencies

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

### Step 6: Start the frontend

```bash
npm run dev
```

Open the application at:

`http://localhost:5173`

## 6. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend status |
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Authenticate a user |
| POST | `/api/applications` | Add an application |
| GET | `/api/applications` | Fetch logged-in user's applications |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

Application routes require a valid JWT bearer token.

## 7. Testing and Debugging

The following workflows were tested during development:

- Backend health endpoint.
- User registration and login.
- Adding an application.
- Application persistence after browser refresh.
- Editing an application.
- Deleting an application.
- Dashboard statistics.
- Application records scoped to authenticated users.

## 8. AI Development Experience – Code0

Code0, the required VS Code extension, was used during development to assist with understanding and reviewing the project.

### Activity 1: Project Structure Analysis

- **Task:** Asked Code0 to explain the existing project structure.
- **How it helped:** Provided an overview of the frontend and backend organization.
- **Independent verification:** Checked the actual project folders and model files in VS Code.
- **Outcome:** Improved understanding of the project architecture. The initial analysis was incomplete, so the files were checked independently.

### Activity 2: Feature Summary

- **Task:** Asked Code0 to summarize the application's existing features.
- **How it helped:** Provided a summary of the application's functionality.
- **Independent verification:** Compared the summary with the React components and backend routes.
- **Outcome:** Identified the implemented application features.

### Activity 3: Code Review

- **Task:** Asked Code0 to review the project for potential bugs, validation issues and error handling.
- **How it helped:** Highlighted areas that needed further inspection.
- **Independent verification:** Reviewed the relevant source code and tested application workflows.
- **Outcome:** Identified possible improvements and areas requiring additional validation.

Other AI assistance was also used during development for implementation guidance, debugging and explanations. Code0 was used for the activities described above; it was not used to make the authentication code changes documented in this project.

## 9. Known Limitations

- Email-based password reset is not implemented.
- The frontend uses a local development API URL.
- The application has not been deployed for production use.
- Automated test-suite coverage is not yet implemented.

## 10. Screenshots

### Login Page
![Login Page](https://github.com/Sabeeha07s/CareerTrack/blob/main/login.png.png?raw=true)

### Signup Page
![Signup Page](signup.png)

### Application Dashboard
![Application Dashboard](dashboard.png)

### Adding an Application
![Adding an Application](adding%20application.png)

### Adding a Company
![Adding a Company](adding%20company.png)

### Companies with Application Status
![Companies with Status](companies%20with%20status.png)

## 11. Author

**Shaik Sabeeha Tasleem**

GitHub: https://github.com/Sabeeha07s/CareerTrack
