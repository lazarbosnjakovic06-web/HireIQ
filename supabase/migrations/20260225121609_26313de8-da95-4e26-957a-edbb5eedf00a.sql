
-- Enums
CREATE TYPE public.seniority_level AS ENUM ('junior', 'mid', 'senior');
CREATE TYPE public.job_type AS ENUM ('full-time', 'part-time', 'internship');
CREATE TYPE public.location_type AS ENUM ('onsite', 'hybrid', 'remote');
CREATE TYPE public.job_status AS ENUM ('active', 'closed');
CREATE TYPE public.skill_level AS ENUM ('beginner', 'intermediate', 'advanced');

-- Companies table (seeded, no auth)
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  location TEXT,
  website TEXT,
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Candidate profiles (linked to auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  location TEXT DEFAULT '',
  relocation BOOLEAN DEFAULT false,
  remote_pref public.location_type DEFAULT 'onsite',
  seniority public.seniority_level DEFAULT 'junior',
  years_experience INTEGER DEFAULT 0,
  education TEXT DEFAULT '',
  linkedin TEXT DEFAULT '',
  github TEXT DEFAULT '',
  portfolio TEXT DEFAULT '',
  desired_positions TEXT[] DEFAULT '{}',
  desired_tags TEXT[] DEFAULT '{}',
  job_type_pref public.job_type DEFAULT 'full-time',
  min_salary INTEGER,
  cv_url TEXT,
  about TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Candidate skills with proficiency level
CREATE TABLE public.candidate_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill TEXT NOT NULL,
  level public.skill_level DEFAULT 'intermediate',
  UNIQUE(candidate_id, skill)
);

-- Candidate languages
CREATE TABLE public.candidate_languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  proficiency TEXT DEFAULT 'conversational',
  UNIQUE(candidate_id, language)
);

-- Job postings
CREATE TABLE public.job_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  seniority public.seniority_level DEFAULT 'mid',
  job_type public.job_type DEFAULT 'full-time',
  location_type public.location_type DEFAULT 'onsite',
  location_city TEXT DEFAULT '',
  location_country TEXT DEFAULT '',
  salary_min INTEGER,
  salary_max INTEGER,
  required_skills JSONB DEFAULT '[]'::jsonb,
  nice_skills JSONB DEFAULT '[]'::jsonb,
  technologies JSONB DEFAULT '[]'::jsonb,
  languages JSONB DEFAULT '[]'::jsonb,
  education TEXT DEFAULT '',
  years_exp_min INTEGER DEFAULT 0,
  tags JSONB DEFAULT '[]'::jsonb,
  status public.job_status DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bookmarks (candidates save job posts)
CREATE TABLE public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_post_id UUID NOT NULL REFERENCES public.job_posts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(candidate_id, job_post_id)
);

-- Enable RLS on all tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Companies: publicly readable
CREATE POLICY "Anyone can read companies" ON public.companies FOR SELECT USING (true);

-- Profiles: readable by all (for matching display), writable by owner
CREATE POLICY "Anyone can read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Candidate skills: readable by all, writable by owner
CREATE POLICY "Anyone can read skills" ON public.candidate_skills FOR SELECT USING (true);
CREATE POLICY "Users can insert own skills" ON public.candidate_skills FOR INSERT WITH CHECK (auth.uid() = candidate_id);
CREATE POLICY "Users can update own skills" ON public.candidate_skills FOR UPDATE USING (auth.uid() = candidate_id);
CREATE POLICY "Users can delete own skills" ON public.candidate_skills FOR DELETE USING (auth.uid() = candidate_id);

-- Candidate languages: readable by all, writable by owner
CREATE POLICY "Anyone can read languages" ON public.candidate_languages FOR SELECT USING (true);
CREATE POLICY "Users can insert own languages" ON public.candidate_languages FOR INSERT WITH CHECK (auth.uid() = candidate_id);
CREATE POLICY "Users can update own languages" ON public.candidate_languages FOR UPDATE USING (auth.uid() = candidate_id);
CREATE POLICY "Users can delete own languages" ON public.candidate_languages FOR DELETE USING (auth.uid() = candidate_id);

-- Job posts: publicly readable, writable by anyone (company mode = no auth for MVP)
CREATE POLICY "Anyone can read job posts" ON public.job_posts FOR SELECT USING (true);
CREATE POLICY "Anyone can insert job posts" ON public.job_posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can update job posts" ON public.job_posts FOR UPDATE USING (true);

-- Bookmarks: only own
CREATE POLICY "Users can read own bookmarks" ON public.bookmarks FOR SELECT USING (auth.uid() = candidate_id);
CREATE POLICY "Users can insert own bookmarks" ON public.bookmarks FOR INSERT WITH CHECK (auth.uid() = candidate_id);
CREATE POLICY "Users can delete own bookmarks" ON public.bookmarks FOR DELETE USING (auth.uid() = candidate_id);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_job_posts_updated_at BEFORE UPDATE ON public.job_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, COALESCE(NEW.email, ''), '');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Storage bucket for CVs
INSERT INTO storage.buckets (id, name, public) VALUES ('cvs', 'cvs', false);

CREATE POLICY "Candidates upload own CV" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'cvs' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Candidates update own CV" ON storage.objects FOR UPDATE USING (bucket_id = 'cvs' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Authenticated read CVs" ON storage.objects FOR SELECT USING (bucket_id = 'cvs');

-- SEED: Companies
INSERT INTO public.companies (id, name, industry, location, website, description) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567801', 'TechNova Solutions', 'Technology', 'Belgrade, Serbia', 'https://technova.rs', 'Leading software development company specializing in AI and cloud solutions.'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567802', 'DataFlow Analytics', 'Data Science', 'Novi Sad, Serbia', 'https://dataflow.rs', 'Data analytics and business intelligence consultancy.'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567803', 'CloudBridge Systems', 'Cloud Computing', 'Berlin, Germany', 'https://cloudbridge.de', 'Cloud infrastructure and DevOps consulting firm.'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567804', 'FinTech Innovations', 'Finance', 'London, UK', 'https://fintechinno.co.uk', 'Digital banking and payment solutions provider.'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567805', 'GreenCode Labs', 'Sustainability Tech', 'Amsterdam, Netherlands', 'https://greencode.nl', 'Sustainable technology solutions for environmental challenges.');

-- SEED: Job Posts (10 across 5 companies)
INSERT INTO public.job_posts (company_id, title, description, seniority, job_type, location_type, location_city, location_country, salary_min, salary_max, required_skills, nice_skills, technologies, languages, years_exp_min, tags, status) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567801', 'Senior Frontend Developer', 'Build modern web applications with React and TypeScript. Lead frontend architecture decisions.', 'senior', 'full-time', 'hybrid', 'Belgrade', 'Serbia', 4000, 6000, '["React", "TypeScript", "CSS"]', '["Next.js", "Testing"]', '["React", "TypeScript", "Tailwind CSS", "Vite"]', '["English", "Serbian"]', 5, '["frontend", "web"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567801', 'Junior Backend Developer', 'Join our backend team working with Node.js and PostgreSQL.', 'junior', 'full-time', 'onsite', 'Belgrade', 'Serbia', 1500, 2500, '["JavaScript", "SQL"]', '["Node.js", "Docker"]', '["Node.js", "PostgreSQL", "Express"]', '["English"]', 0, '["backend", "api"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567802', 'Data Analyst', 'Analyze large datasets and create actionable business insights.', 'mid', 'full-time', 'remote', '', '', 3000, 5000, '["Python", "SQL", "Data Analysis"]', '["Tableau", "Machine Learning"]', '["Python", "Pandas", "SQL", "Tableau"]', '["English"]', 2, '["data", "analytics"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567802', 'ML Engineer Intern', 'Work on machine learning projects with real-world data.', 'junior', 'internship', 'hybrid', 'Novi Sad', 'Serbia', 800, 1200, '["Python", "Mathematics"]', '["TensorFlow", "PyTorch"]', '["Python", "Scikit-learn"]', '["English", "Serbian"]', 0, '["data", "ml", "ai"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567803', 'DevOps Engineer', 'Design and maintain CI/CD pipelines, cloud infrastructure on AWS and GCP.', 'senior', 'full-time', 'remote', '', '', 5000, 8000, '["AWS", "Docker", "Kubernetes", "CI/CD"]', '["Terraform", "GCP"]', '["AWS", "Docker", "Kubernetes", "Jenkins"]', '["English", "German"]', 4, '["devops", "cloud", "infrastructure"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567803', 'Cloud Architect', 'Design scalable cloud architectures for enterprise clients.', 'senior', 'full-time', 'hybrid', 'Berlin', 'Germany', 6000, 10000, '["AWS", "Cloud Architecture", "Security"]', '["Azure", "GCP"]', '["AWS", "Terraform", "CloudFormation"]', '["English", "German"]', 6, '["cloud", "architecture"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567804', 'Full Stack Developer', 'Build fintech applications with React frontend and Python backend.', 'mid', 'full-time', 'hybrid', 'London', 'UK', 4500, 7000, '["React", "Python", "SQL"]', '["Django", "Docker"]', '["React", "Python", "Django", "PostgreSQL"]', '["English"]', 3, '["fullstack", "fintech"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567804', 'QA Engineer', 'Ensure quality of financial software through automated and manual testing.', 'mid', 'part-time', 'remote', '', '', 2000, 3500, '["Testing", "Selenium", "SQL"]', '["Cypress", "Jest"]', '["Selenium", "Cypress", "Postman"]', '["English"]', 2, '["qa", "testing"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567805', 'React Native Developer', 'Develop cross-platform mobile apps for sustainability tracking.', 'mid', 'full-time', 'remote', '', '', 3500, 5500, '["React Native", "JavaScript", "TypeScript"]', '["iOS", "Android"]', '["React Native", "Expo", "TypeScript"]', '["English", "Dutch"]', 2, '["mobile", "frontend"]', 'active'),
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567805', 'UX/UI Designer', 'Design intuitive interfaces for green technology products.', 'junior', 'full-time', 'onsite', 'Amsterdam', 'Netherlands', 2500, 4000, '["Figma", "UI Design", "UX Research"]', '["Prototyping", "Design Systems"]', '["Figma", "Adobe XD", "Sketch"]', '["English", "Dutch"]', 1, '["design", "ux", "ui"]', 'active');
