# AI Interview Platform

A full-stack AI interview practice platform for coding, aptitude, logic, verbal, behavioral, and HR interview rounds.

The React frontend provides an interview workspace and multiple question formats, while the Express backend manages authentication, resume uploads, AI-generated questions and evaluations, database records, and code execution.

## Features

- JWT-based signup and login
- Coding interview round with a Monaco code editor
- Automatic code execution and test-case evaluation through Judge0
- Aptitude, logic, and verbal quiz rounds
- Resume upload and text extraction
- AI-generated behavioral and HR interview questions
- Gemini-powered interview evaluation and follow-up questions
- Interview result storage and MongoDB-backed question data

## Tech Stack

### Frontend

- React 19
- Vite
- React Router
- TanStack Query
- Axios
- Tailwind CSS
- Monaco Editor
- Radix UI and Lucide React

### Backend

- Node.js and Express 5
- MongoDB and Mongoose
- JSON Web Tokens
- bcrypt/bcryptjs
- Google Gemini API
- Judge0 via RapidAPI
- Cloudinary, Multer, PDF parsing, and Mammoth

## Project Structure

```text
aiinterview/
├── client/                 # React and Vite frontend
│   └── src/
│       ├── components/     # Shared UI components
│       ├── midpages/       # Round introduction pages
│       └── pages/          # Login, dashboard, and interview rounds
├── backend/                # Express API
│   ├── authorization/      # JWT middleware
│   ├── config/             # Database, Cloudinary, and seed configuration
│   ├── controllers/        # API business logic
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routes
│   └── services/           # Code execution and question helpers
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB database
- Google Gemini API key
- RapidAPI Judge0 key for coding execution
- Cloudinary account for resume uploads

## Environment Variables

Create `backend/.env`:

```env
PORT=5000
MONGO_URL=mongodb://localhost:27017/aiinterview
SECRET_KEY=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_rapidapi_key
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com
```

Create `client/.env`:

```env
VITE_BACKEND_URL=http://localhost:5000
```

For deployed environments, set `VITE_BACKEND_URL` to the public backend URL. `VITE_API_BASE_URL` is also supported as a fallback for code execution configuration.

## Installation

Install the frontend and backend dependencies separately:

```powershell
cd backend
npm install

cd ..\client
npm install
```

## Running the Application

Start the backend from the `backend` directory:

```powershell
cd backend
nodemon index.js
```

Or use Node directly:

```powershell
node index.js
```

Start the frontend from the `client` directory:

```powershell
cd client
npm run dev
```

Open the URL printed by Vite, typically `http://localhost:5173`.

## API Routes

The backend mounts the following route groups:

| Route prefix | Purpose |
|---|---|
| `/user` | Signup, login, and authenticated user data |
| `/upload` | Resume upload and parsing |
| `/questions` | Coding questions and interview prompts |
| `/code` | Judge0 code submission and test execution |
| `/aptitude` | Aptitude quiz questions and submissions |
| `/logic` | Logic question data |
| `/verbal` | Verbal question data |
| `/hr` | HR interview questions |
| `/interview` | Interview evaluation and results |

## Available Frontend Routes

| Route | Page |
|---|---|
| `/` | Landing page |
| `/signup` | User registration |
| `/login` | User login |
| `/home` | Interview round dashboard |
| `/coding` | Coding challenge workspace |
| `/behavioraldesc` | Behavioral round introduction |
| `/behaviourround` | Behavioral interview round |
| `/aptidesc` | Aptitude round introduction |
| `/apquiz` | Aptitude quiz |
| `/logicquiz` | Logic quiz |
| `/verbalquiz` | Verbal quiz |
| `/hrdesc` | HR round introduction |
| `/hrround` | HR interview round |

## Build and Validation

Build the frontend:

```powershell
cd client
npm run build
```

Run frontend lint checks:

```powershell
cd client
npm run lint
```

The backend currently does not define a test script. Add one before relying on automated backend test validation.

## Database Setup

MongoDB is initialized by `backend/config/db.js` using `MONGO_URL`.

The project includes `backend/config/seed.js` for inserting question datasets. Because the seed script is configured to connect directly to MongoDB and has a direct execution path, review it and run it only after confirming the configured database and seed data:

```powershell
cd backend
node config/seed.js
```

## Security Notes

- Keep `.env` files out of source control.
- Use a strong, unique `SECRET_KEY` for JWT signing.
- Restrict Cloudinary credentials and Gemini/Judge0 API keys to the required services.
- Configure CORS and backend origin restrictions before production deployment.

## License

No license has been specified for this repository.
