/*
# Create color_favorites and color_history tables

1. New Tables
- `color_favorites`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users with cascade delete)
  - `color_hex` (text, not null) — the saved HEX color code, e.g. "#FF5733"
  - `color_name` (text, nullable) — an optional human-readable name for the color
  - `created_at` (timestamptz, defaults to now())
- `color_history`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users with cascade delete)
  - `color_hex` (text, not null) — the generated/copied HEX color code
  - `action` (text, not null, defaults to 'generated') — what triggered the history entry: 'generated', 'copied', 'picked'
  - `created_at` (timestamptz, defaults to now())

2. Security
- Enable RLS on both tables.
- Owner-scoped CRUD: each authenticated user can only SELECT, INSERT, UPDATE, and DELETE rows they own.
- `user_id` defaults to `auth.uid()` so client inserts that omit `user_id` still satisfy the INSERT WITH CHECK policy.

3. Indexes
- Index on `user_id` for both tables (most queries are scoped per user).
- Index on `created_at` on `color_history` for ordering the recent-history feed.

4. Important Notes
- This is a multi-user app with a sign-in screen, so policies are scoped `TO authenticated` with `auth.uid() = user_id` ownership checks.
- The `DEFAULT auth.uid()` on `user_id` allows the frontend to insert rows without explicitly passing the owner.
- No destructive operations are performed on existing data.
*/

CREATE TABLE IF NOT EXISTS color_favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  color_hex text NOT NULL,
  color_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE color_favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_favorites" ON color_favorites;
CREATE POLICY "select_own_favorites" ON color_favorites
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_favorites" ON color_favorites;
CREATE POLICY "insert_own_favorites" ON color_favorites
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_favorites" ON color_favorites;
CREATE POLICY "update_own_favorites" ON color_favorites
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_favorites" ON color_favorites;
CREATE POLICY "delete_own_favorites" ON color_favorites
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_color_favorites_user_id ON color_favorites(user_id);

CREATE TABLE IF NOT EXISTS color_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  color_hex text NOT NULL,
  action text NOT NULL DEFAULT 'generated',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE color_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_history" ON color_history;
CREATE POLICY "select_own_history" ON color_history
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_history" ON color_history;
CREATE POLICY "insert_own_history" ON color_history
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_history" ON color_history;
CREATE POLICY "update_own_history" ON color_history
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_history" ON color_history;
CREATE POLICY "delete_own_history" ON color_history
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_color_history_user_id ON color_history(user_id);
CREATE INDEX IF NOT EXISTS idx_color_history_created_at ON color_history(created_at DESC);
