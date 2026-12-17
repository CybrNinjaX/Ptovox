# Ptovox

Ptovox is a React/Vite model library with an Express API and PostgreSQL storage for models uploaded from the Admin page.

## Backend setup

1. Create the database and user if they do not already exist. In PostgreSQL, connect to `ptovox_db` as its owner or a database administrator and run:

   ```sql
   GRANT CONNECT ON DATABASE ptovox_db TO ptovox_user;
   GRANT USAGE, CREATE ON SCHEMA public TO ptovox_user;
   GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE models TO ptovox_user;
   GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ptovox_user;
   ALTER DEFAULT PRIVILEGES IN SCHEMA public
     GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ptovox_user;
   ALTER DEFAULT PRIVILEGES IN SCHEMA public
     GRANT USAGE, SELECT ON SEQUENCES TO ptovox_user;
   ```

   The API expects the existing `models` table to use UUID IDs and the columns in your database schema: `id`, `title`, `description`, `format`, `file_size`, `preview_url`, `file_url`, `category`, `is_published`, `metadata`, `created_at`, and `updated_at`. It publishes uploaded rows by setting `is_published` to `TRUE` and stores the asset type and original filename in `metadata`.

2. Copy `.env.example` to `.env`, then set `DATABASE_URL` to your local connection. Keep `.env` private and use a strong password outside local development.

   ```env
   DATABASE_URL=postgresql://ptovox_user:YOUR_PASSWORD@localhost:5432/ptovox_db
   PORT=3000
   MAX_UPLOAD_MB=250
   ```

3. Install dependencies and start the API and frontend together:

   ```bash
   npm install
   npm run dev
   ```

   This starts the API on port 3000 and Vite on port 5173. Open the Vite URL shown in the terminal. The frontend proxies `/api` and `/uploads` to the API. Check `http://localhost:3000/api/health` for the database connection status. `npm start` can still be used to run only the API.

Uploads are stored in the ignored `uploads/` directory and model metadata in PostgreSQL. Back up both to preserve uploaded assets. `npm run build` builds the frontend; serve its `dist/` directory through your production web server and proxy `/api` and `/uploads` to the API.

## App structure

- `src/pages/` contains full page views, including the model detail page at `/models/:id`.
- `src/components/` contains reusable UI such as the admin manager.
- `src/data/` holds the built-in model catalog.
- `src/services/` contains frontend API calls for listing, loading, publishing, editing, and deleting models.
- `server/` contains the Express API; `GET /api/models/:id` serves an individual published model for direct detail links.
