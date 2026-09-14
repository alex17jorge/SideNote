# SideNote

SideNote is a personal reading library for organizing books and keeping notes while reading. Users can create an account, add books, track reading status and ratings, choose cover art, and manage annotations attached to each book.

## Why I built this

I started reading books and noticed how many people use sticky notes or write directly on the page to capture their thoughts. That inspired me to build something centered around book annotations, a digital space where readers can save quotes, ideas, reactions, and observations alongside their personal library.

## Library Page
<img width="1106" height="654" alt="image" src="https://github.com/user-attachments/assets/f124a50a-a7df-43a1-9e09-076f9f991821" />

## Book Page
<img width="1253" height="653" alt="image" src="https://github.com/user-attachments/assets/08756fb5-c909-42ca-b1c5-c6264171501d" />

## Features

- Account registration, login, session-based authentication, and logout
- Personal library with books scoped to the signed-in user
- Add books with title, author, status, rating, and optional cover art
- Search Open Library for book covers
- Track reading status: planned, reading, or completed
- Five-star ratings for completed books
- Add, edit, filter, and bulk-delete annotations
- Bulk-delete books, including their associated annotations
- Responsive React interface with reusable forms, cards, modals, and controls

## Tech stack

### Frontend

- React 19
- React Router 8
- Vite 8
- JavaScript and JSX
- CSS with component-level stylesheets

### Backend

- Node.js with ES modules
- Express 5
- PostgreSQL with the `pg` client
- Passport and Passport Local for authentication
- `express-session` with `connect-pg-simple` for PostgreSQL-backed sessions
- Argon2 for password hashing and verification
- CORS for development client/server communication

### External service

- Open Library Search API for book and cover searches

## Project structure

```text
SideNote/
├── client/                  React/Vite frontend
│   └── src/
│       ├── components/
│       │   ├── annotations/ Annotation cards, lists, forms, filters, and modals
│       │   ├── books/       Book cards, forms, sidebar, covers, and modals
│       │   ├── library/     Library page components
│       │   └── shared/      Shared modal and form styles
│       ├── pages/            Login, registration, and book pages
│       ├── App.jsx          Client routes and book state
│       └── main.jsx         React entry point
├── server/                  Express API
│   ├── src/
│   │   ├── routes/          Authentication, books, and annotations endpoints
│   │   ├── auth.js          Passport strategy and auth middleware
│   │   ├── db.js            PostgreSQL connection pool
│   │   └── server.js        Express/session setup and route registration
│   └── migrations/          PostgreSQL schema updates
└── README.md
```

## How authentication works

Passwords are hashed with Argon2 before they are stored. Passport verifies credentials and serializes the user ID into a server-side session. Sessions are stored in PostgreSQL and represented in the browser by an HTTP-only `connect.sid` cookie.

The book and annotation APIs use authentication middleware and filter records by the authenticated user's ID. The client sends login, registration, and logout requests with credentials enabled.

## Requirements

- Node.js 18 or newer
- PostgreSQL database
- npm

## Setup

Clone the repository and install dependencies in both applications:

```bash
cd client
npm install

cd ../server
npm install
```

Create `server/.env` with values for your local environment:

```env
PORT=3000
CLIENT_URL=http://localhost:5173
SESSION_SECRET=replace-with-a-long-random-secret

PGHOST=localhost
PGPORT=5432
PGDATABASE=sidenote
PGUSER=postgres
PGPASSWORD=your-postgres-password
```

Run the database migrations in `server/migrations/` in numeric order against the SideNote database. The migrations add authentication ownership fields, convert ratings to a five-star scale, and remove obsolete book-page fields. The database must already contain the base `books` and `annotations` tables expected by the API.

Start the API and frontend in separate terminals:

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

The frontend runs at [http://localhost:5173](http://localhost:5173) and proxies `/api` requests to the server at `http://localhost:3000`.

## Available scripts

### Client

```bash
npm run dev       # Start Vite development server
npm run build     # Create a production build
npm run preview   # Preview the production build
npm run lint      # Run ESLint
```

### Server

```bash
npm run dev       # Start the API with Node watch mode
npm start         # Start the API
```

## API overview

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Books

- `GET /api/books`
- `POST /api/books`
- `PATCH /api/books/:id`
- `DELETE /api/books`
- `GET /api/books/cover-search`

### Annotations

- `GET /api/books/:bookId/annotations`
- `POST /api/books/:bookId/annotations`
- `PATCH /api/books/:bookId/annotations/:annotationId`
- `DELETE /api/books/:bookId/annotations`

All book and annotation endpoints require an authenticated session.

## Security notes

- Never commit `server/.env` or real database credentials.
- Use a strong, unique `SESSION_SECRET` outside local development.
- Production sessions use secure cookies when `NODE_ENV=production`.
- User passwords are never stored directly; only Argon2 hashes are persisted.



