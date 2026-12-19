# TaskFlow

TaskFlow is a full-stack task management application built with the MERN stack. It helps users organize their work in one place by creating, updating, prioritizing, tracking, and scheduling personal tasks.

The application includes user registration and login, a protected workspace, task status and priority management, search and filtering, and an upcoming-task view.

## Features

### User authentication
- Register with a name, email address, password, and password confirmation.
- Log in to an existing account.
- Passwords are hashed with `bcryptjs` before they are stored.
- JSON Web Tokens (JWT) are used to authenticate protected API requests.
- The workspace and task APIs require authentication.
- Users can access and manage only their own tasks.

### Task management
- Create, view, edit, and delete tasks.
- Set a task title, description, status, priority, and optional due date.
- Track tasks using the following statuses:
  - Pending
  - In Progress
  - Completed
- Assign one of three priority levels:
  - Low
  - Medium
  - High
- Update task status and mark tasks as completed.

### Workspace and productivity
- Dashboard with task statistics.
- Dedicated views for all tasks, upcoming tasks, and completed tasks.
- Search tasks and filter by status or priority.
- Sort tasks and switch between grid and list layouts.
- Upcoming tasks are grouped by schedule, including overdue, due today, next seven days, later, and tasks without a due date.
- Loading states, confirmation dialogs, and toast notifications provide feedback during common actions.

## Screenshots

### Dashboard
![TaskFlow Dashboard](screenshots/dashboard.png)

### My Tasks
![TaskFlow My Tasks](screenshots/my-tasks.png)

### Upcoming Tasks
![TaskFlow Upcoming Tasks](screenshots/upcoming-tasks.png)

### Completed Tasks
![TaskFlow Completed Tasks](screenshots/completed-tasks.png)

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Routing | React Router |
| HTTP requests | Axios |
| Icons | Lucide React |
| Styling | CSS |
| Backend | Node.js, Express |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| Configuration | dotenv |
| Development tools | Nodemon, ESLint |

## Application Architecture

TaskFlow uses a React frontend that communicates with an Express REST API. The backend uses Mongoose to read and write application data in MongoDB.

```text
Browser
  |
  v
React + Vite frontend
  |
  | Axios requests (JWT sent in Authorization header)
  v
Express REST API
  |
  +--> Authentication middleware
  |
  +--> Route handlers and controllers
  |
  +--> Mongoose models
          |
          v
       MongoDB
```

### Backend request flow

1. The frontend sends an API request using Axios.
2. The Axios request interceptor attaches the stored JWT when available.
3. Protected routes pass the token to the authentication middleware.
4. The middleware verifies the token and loads the authenticated user.
5. Controllers validate input and perform operations using Mongoose.
6. The API returns a JSON response. Centralized error middleware formats unexpected and validation errors.

## Project Structure

```text
TaskFlow/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── scripts/
│   │   └── assignLegacyTasks.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── .gitignore
```

## Getting Started

### Prerequisites

Install the following before running the application:

- [Node.js](https://nodejs.org/) (a version compatible with the installed Vite and package dependencies)
- npm (included with Node.js)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a MongoDB connection URI

### 1. Clone the repository

```bash
git clone https://github.com/Diksha-Chavan24/TaskFlow.git
cd TaskFlow
```

### 2. Configure the backend

Open a terminal in the project root and run:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory. You can use `.env.example` as a reference:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

Use a strong, private value for `JWT_SECRET`. Do not commit `.env` files or share their contents.

### 3. Configure the frontend

Open a second terminal in the project root:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend uses this URL to connect to the backend API. The same default API URL is used when `VITE_API_URL` is not set.

### 4. Start the backend

From the `server` directory:

```bash
npm run dev
```

The backend uses port `5000` by default. The root endpoint can be opened at:

```text
http://localhost:5000/
```

It responds with `TaskFlow API is running!` when the API server is running.

For a regular start without Nodemon, use:

```bash
npm start
```

### 5. Start the frontend

From the `client` directory, in the second terminal:

```bash
npm run dev
```

Open the local URL printed by Vite in the terminal (commonly `http://localhost:5173/`).

Register an account or log in to open the protected workspace.

## Environment Variables

### Backend (`server/.env`)

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | Port used by the Express server | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/taskflow` |
| `JWT_SECRET` | Secret used to sign and verify JWTs | Use a long random secret |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |

The backend exits during startup if `JWT_SECRET` is missing.

### Frontend (`client/.env`)

| Variable | Purpose | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000/api` |

## API Reference

Base URL for local development:

```text
http://localhost:5000/api
```

Protected endpoints require this request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

### Authentication endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create an account |
| `POST` | `/auth/login` | Public | Log in and receive a JWT |
| `GET` | `/auth/me` | Protected | Get the authenticated user's profile |
| `POST` | `/auth/logout` | Protected | Confirm logout |

Example registration body:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "your-password",
  "confirmPassword": "your-password"
}
```

Example login body:

```json
{
  "email": "user@example.com",
  "password": "your-password"
}
```

### Task endpoints

All task endpoints require a valid JWT.

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/tasks` | Create a task |
| `GET` | `/tasks` | Get tasks belonging to the authenticated user |
| `GET` | `/tasks/:id` | Get one task belonging to the authenticated user |
| `PUT` | `/tasks/:id` | Update a task belonging to the authenticated user |
| `DELETE` | `/tasks/:id` | Delete a task belonging to the authenticated user |

Example task request body:

```json
{
  "title": "Prepare project documentation",
  "description": "Write the TaskFlow README",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2026-12-25"
}
```

Valid status values are `Pending`, `In Progress`, and `Completed`. Valid priority values are `Low`, `Medium`, and `High`. The due date is optional.

## Validation and Security

- Passwords are hashed using `bcryptjs`; plain-text passwords are not stored.
- Password hashes are excluded from normal user queries and safe user responses.
- JWTs are signed with the server-side `JWT_SECRET` and have a configurable expiration.
- Protected routes verify the JWT and load the corresponding user.
- Task ownership is assigned from the authenticated user on the server, rather than trusting a user ID supplied in the request body.
- Task queries and updates are scoped to the authenticated user.
- Request validation checks task titles, descriptions, status, priority, due dates, and task IDs.
- Centralized error middleware returns consistent JSON error responses.
- Environment files containing secrets are excluded from version control through `.gitignore`.

## AI Development Experience – Code0

Code0 VS Code Extension was used as an AI development assistant during the development of TaskFlow. Its suggestions were reviewed, tested, and independently verified.

### Development Activities

**1. Backend Validation and Centralized Error Handling**
- Used Code0 to plan improvements to task input validation and centralized error handling.
- Independently reviewed the controller and middleware changes.
- Ran `node --check` on the relevant backend files and manually tested API workflows.
- **Outcome:** Improved input validation and consistent API error handling.

**2. Authentication and Protected Routes**
- Used Code0 to assist with authentication implementation and application-flow improvements.
- Independently tested registration, login, logout, and protected workspace access.
- **Outcome:** Authenticated users can access and manage their own tasks.

**3. Frontend UI Improvements**
- Used Code0 to assist with refining the TaskFlow interface and task-management experience.
- Independently checked the frontend using ESLint and a production build, and tested the screens in the browser.
- **Outcome:** Improved dashboard and task-management usability.

**4. Debugging and Code Verification**
- Used Code0 to assist with reviewing implementation changes and investigating development issues.
- Independently performed JavaScript syntax checks and tested the application locally.
- **Outcome:** Verified the main application workflows and resolved development issues.

### Independent Verification

The following were manually checked:
- User registration, login, and logout.
- Task creation, editing, and deletion.
- Task status and priority updates.
- MongoDB data persistence.
- Protected routes and authenticated API requests.
- Backend JavaScript syntax.
- Frontend linting and production build.

**Note:** A dedicated automated backend test suite is not currently configured.

## Available Scripts

### Frontend (`client/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint checks |

### Backend (`server/`)

| Command | Description |
|---|---|
| `npm run dev` | Start the API with Nodemon |
| `npm start` | Start the API with Node.js |

A test script placeholder is present in the backend `package.json`; an automated backend test suite is not currently configured.

## Future Enhancements

Potential areas for further development include automated backend tests, deployment configuration, and additional task collaboration capabilities.

## Author

**Diksha Chavan**

- GitHub: [Diksha-Chavan24](https://github.com/Diksha-Chavan24)

---

If you find an issue or have a suggestion, feel free to open an issue in the repository.
