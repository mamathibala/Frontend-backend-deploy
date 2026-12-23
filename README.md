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

## Deploy the frontend with GitHub and Netlify

1. Push this repository to GitHub.
2. In Netlify, select **Add new project → Import an existing project**.
3. Choose the GitHub repository.
4. Netlify reads `netlify.toml` automatically. The frontend base directory,
   build command, and publish directory are already configured.
5. In **Environment variables**, add:

   ```text
   VITE_API_URL=https://your-render-service.onrender.com
   ```

   Replace the value with your actual Render backend URL and omit the trailing
   slash.
6. Deploy the project.

The `[[redirects]]` rule in `netlify.toml` serves `index.html` for frontend
routes. The environment variable is embedded in the frontend during the
Netlify build, so trigger a new deployment after changing it.

## Automate deployment with GitHub Actions

The workflow in `.github/workflows/deploy-netlify.yml` automatically builds and
deploys the frontend whenever changes are pushed to the `main` branch.

Add these repository secrets under **GitHub → Settings → Secrets and variables
→ Actions → New repository secret**:

| Secret | Value |
|---|---|
| `NETLIFY_AUTH_TOKEN` | Personal access token from Netlify |
| `NETLIFY_SITE_ID` | The API/site ID from your Netlify site |
| `VITE_API_URL` | `https://your-render-service.onrender.com` |

To create the Netlify authentication token:

1. Open Netlify **User settings → Applications**.
2. Create a personal access token.
3. Store it in the `NETLIFY_AUTH_TOKEN` GitHub secret.

To find the site ID:

1. Open your Netlify site.
2. Go to **Site configuration → General → Site details**.
3. Copy the **Site ID** and store it in `NETLIFY_SITE_ID`.

After adding the secrets, push a commit to `main` or run the workflow manually
from GitHub under **Actions → Deploy frontend to Netlify → Run workflow**.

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

## Connect Supabase MCP in VS Code

This repository includes `.vscode/mcp.json`, which configures the hosted
Supabase MCP server for VS Code.

1. Open this repository in VS Code.
2. Open `.vscode/mcp.json`.
3. Click **Start** above the `supabase` server.
4. Complete the Supabase browser sign-in and authorize the MCP connection.
5. Select the organization that contains your Supabase project.

The MCP connection is for VS Code tooling and is separate from the Node.js
application's direct Supabase SDK connection. MCP does not replace the
`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` environment variables.
