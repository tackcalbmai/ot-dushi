CREATE TABLE public.od_sessions(
 digest text PRIMARY KEY, uid uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
 method text NOT NULL, issued timestamptz NOT NULL DEFAULT now(),
 expires timestamptz NOT NULL DEFAULT (now()+interval '7 days')
);
CREATE INDEX od_sessions_uid ON public.od_sessions(uid);
CREATE TABLE public.od_keys(
 credential text PRIMARY KEY, uid uuid NOT NULL REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
 pub text NOT NULL, counter bigint NOT NULL, added timestamptz DEFAULT now()
);
CREATE TABLE public.od_challenges(
 id text PRIMARY KEY, challenge text NOT NULL, binding text NOT NULL, expires timestamptz NOT NULL DEFAULT (now()+interval '3 minutes')
);
CREATE TABLE public.od_wallet_owners(
 uid uuid PRIMARY KEY REFERENCES neon_auth."user"(id), grant_id uuid UNIQUE NOT NULL REFERENCES public.od_access_grants(id)
);
ALTER TABLE public.od_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.od_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.od_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.od_wallet_owners ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.od_sessions,public.od_keys,public.od_challenges,public.od_wallet_owners FROM PUBLIC;
