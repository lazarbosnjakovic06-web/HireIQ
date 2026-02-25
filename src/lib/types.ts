export type SeniorityLevel = 'junior' | 'mid' | 'senior';
export type JobType = 'full-time' | 'part-time' | 'internship';
export type LocationType = 'onsite' | 'hybrid' | 'remote';
export type JobStatus = 'active' | 'closed';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Company {
  id: string;
  name: string;
  industry: string | null;
  location: string | null;
  website: string | null;
  description: string | null;
  logo_url: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  location: string;
  relocation: boolean;
  remote_pref: LocationType;
  seniority: SeniorityLevel;
  years_experience: number;
  education: string;
  linkedin: string;
  github: string;
  portfolio: string;
  desired_positions: string[];
  desired_tags: string[];
  job_type_pref: JobType;
  min_salary: number | null;
  cv_url: string | null;
  about: string;
  created_at: string;
  updated_at: string;
}

export interface CandidateSkill {
  id: string;
  candidate_id: string;
  skill: string;
  level: SkillLevel;
}

export interface CandidateLanguage {
  id: string;
  candidate_id: string;
  language: string;
  proficiency: string;
}

export interface JobPost {
  id: string;
  company_id: string;
  title: string;
  description: string;
  seniority: SeniorityLevel;
  job_type: JobType;
  location_type: LocationType;
  location_city: string;
  location_country: string;
  salary_min: number | null;
  salary_max: number | null;
  required_skills: string[];
  nice_skills: string[];
  technologies: string[];
  languages: string[];
  education: string;
  years_exp_min: number;
  tags: string[];
  status: JobStatus;
  created_at: string;
  updated_at: string;
  companies?: Company;
}

export interface Bookmark {
  id: string;
  candidate_id: string;
  job_post_id: string;
  created_at: string;
  job_posts?: JobPost & { companies?: Company };
}

export interface MatchResult {
  score: number;
  reasons: string[];
}
