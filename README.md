# Mini Social Post Application

A full-stack social media application built using the MERN stack. Users can create accounts, share text and image posts, explore a public feed, like posts, and comment on posts.

## Features

- User registration and login
- Secure password hashing and JWT authentication
- Create text, image, or combined posts
- Public feed displaying posts from all users
- Like and unlike posts
- Add and view comments
- Display usernames, likes, and comment counts
- Responsive user interface

## Tech Stack

### Frontend

- React.js
- Vite
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs

### Tools

- Git and GitHub
- Postman
- MongoDB Atlas

## Project Structure

```text
mini-social-app/
│
├── frontend/
│   └── React application
│
├── backend/
│   ├── config/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   └── server.js
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
cd mini-social-app
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory and configure the required environment variables.

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

### 4. Run the Application

Start the backend and frontend development servers in separate terminals.

## Database Design

The application uses MongoDB with two collections:

- **Users:** Stores user account information.
- **Posts:** Stores post content, images, likes, and comments.

## Project Guidelines

- Maintain separate frontend and backend folders.
- Use only two MongoDB collections.
- Implement secure authentication.
- Follow reusable and maintainable coding practices.
- Ensure like and comment updates reflect immediately in the UI.

## Deployment

- Frontend: Vercel / Netlify
- Backend: Render
- Database: MongoDB Atlas

## Project Status

Under Development

## Author

Developed as part of the 3W Full Stack Internship Assignment.
