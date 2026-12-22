# React + Node + Supabase

A simple full-stack application with:

- A React frontend built with Vite
- A Node.js/Express API
- A Supabase database

## Project structure

```text
frontend/  React application
backend/   Express API and Supabase client
supabase/  Database schema
```

## Setup

1. Create a Supabase project.
2. Run the SQL in `supabase/schema.sql` in the Supabase SQL editor.
3. Copy the environment examples:

   ```powershell
   Copy-Item backend\.env.example backend\.env
   Copy-Item frontend\.env.example frontend\.env
   ```

4. Add your Supabase project URL and keys to the `.env` files.
5. Install dependencies:

   ```powershell
   npm install
   ```

6. Start the backend:

   ```powershell
   npm run dev:backend
   ```

7. In another terminal, start the frontend:

   ```powershell
   npm run dev:frontend
   ```

The frontend runs on `http://localhost:5173` and the API on
`http://localhost:3001`.

## Environment variables

Backend (`backend/.env`):

- `SUPABASE_URL`: your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: your Supabase service-role key
- `PORT`: API port, defaults to `3001`
- `FRONTEND_URL`: frontend URL, defaults to `http://localhost:5173`

Frontend (`frontend/.env`):

- `VITE_API_URL`: API base URL, defaults to `http://localhost:3001`

The service-role key is used only by the backend and must never be placed in
the frontend environment.
