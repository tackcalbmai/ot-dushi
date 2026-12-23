CREATE TABLE IF NOT EXISTS public.od_profile_favorites (
  user_id uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  card text NOT NULL CHECK (card ~ '^[A-Za-z0-9_-]{1,120}$'),
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, card)
);
CREATE TABLE IF NOT EXISTS public.od_login_limits (
  bucket text PRIMARY KEY,
  attempts integer NOT NULL,
  until_at timestamptz NOT NULL
);
ALTER TABLE public.od_profile_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.od_login_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.od_profile_favorites, public.od_login_limits FROM PUBLIC;
