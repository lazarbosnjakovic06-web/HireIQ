
-- Roles enum and table (per security guidelines: roles in separate table)
CREATE TYPE public.app_role AS ENUM ('candidate', 'company');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking (prevents recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS for user_roles
CREATE POLICY "Users can read own roles" ON public.user_roles
FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own candidate role" ON public.user_roles
FOR INSERT WITH CHECK (auth.uid() = user_id AND role = 'candidate');

-- Company-user mapping table
CREATE TABLE public.company_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  UNIQUE(user_id, company_id)
);
ALTER TABLE public.company_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can read company_users" ON public.company_users
FOR SELECT TO authenticated USING (true);

-- Fix job_posts RLS: only authenticated company users can insert/update their own company's jobs
DROP POLICY IF EXISTS "Anyone can insert job posts" ON public.job_posts;
DROP POLICY IF EXISTS "Anyone can update job posts" ON public.job_posts;

CREATE POLICY "Companies can insert own job posts" ON public.job_posts
FOR INSERT WITH CHECK (
  public.has_role(auth.uid(), 'company')
  AND company_id IN (SELECT cu.company_id FROM public.company_users cu WHERE cu.user_id = auth.uid())
);

CREATE POLICY "Companies can update own job posts" ON public.job_posts
FOR UPDATE USING (
  public.has_role(auth.uid(), 'company')
  AND company_id IN (SELECT cu.company_id FROM public.company_users cu WHERE cu.user_id = auth.uid())
);
