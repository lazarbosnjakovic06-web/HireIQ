import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import JobCard from '@/components/JobCard';
import EmptyState from '@/components/EmptyState';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Briefcase, Search } from 'lucide-react';
import { calculateMatchScore } from '@/lib/matching';
import type { Profile, CandidateSkill, CandidateLanguage, JobPost, Company } from '@/lib/types';

export default function BrowseJobs() {
  const { user, role } = useAuth();
  const [search, setSearch] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterSeniority, setFilterSeniority] = useState('all');

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['active-jobs'],
    queryFn: async () => {
      const { data } = await supabase.from('job_posts').select('*, companies(*)').eq('status', 'active').order('created_at', { ascending: false });
      return (data || []) as unknown as (JobPost & { companies: Company })[];
    },
  });

  // Only fetch candidate data if logged in as candidate
  const isCandidate = user && role === 'candidate';

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', user!.id).single();
      return data as unknown as Profile;
    },
    enabled: !!isCandidate,
  });

  const { data: skills = [] } = useQuery({
    queryKey: ['skills', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('candidate_skills').select('*').eq('candidate_id', user!.id);
      return (data || []) as unknown as CandidateSkill[];
    },
    enabled: !!isCandidate,
  });

  const { data: languages = [] } = useQuery({
    queryKey: ['languages', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('candidate_languages').select('*').eq('candidate_id', user!.id);
      return (data || []) as unknown as CandidateLanguage[];
    },
    enabled: !!isCandidate,
  });

  const scoredJobs = useMemo(() => {
    return jobs
      .map(job => {
        const match = profile ? calculateMatchScore(profile, skills, languages, job) : null;
        return { job, company: job.companies, score: match?.score, reasons: match?.reasons };
      })
      .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  }, [jobs, profile, skills, languages]);

  const filteredJobs = useMemo(() => {
    return scoredJobs.filter(j => {
      if (search) {
        const s = search.toLowerCase();
        if (!j.job.title.toLowerCase().includes(s) &&
          !j.company?.name?.toLowerCase().includes(s) &&
          !(j.job.tags as string[])?.some(t => t.toLowerCase().includes(s))) return false;
      }
      if (filterLocation !== 'all' && j.job.location_type !== filterLocation) return false;
      if (filterSeniority !== 'all' && j.job.seniority !== filterSeniority) return false;
      return true;
    });
  }, [scoredJobs, search, filterLocation, filterSeniority]);

  return (
    <Layout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Aktivni oglasi za posao</h1>
          <p className="text-muted-foreground">
            {isCandidate ? 'Oglasi su sortirani po match score na osnovu vašeg profila.' : 'Prijavite se kao kandidat za personalizovani match score.'}
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pretraži po naslovu, kompaniji ili tagu..." className="pl-10" />
          </div>
          <Select value={filterLocation} onValueChange={setFilterLocation}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Lokacija" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Sve lokacije</SelectItem>
              <SelectItem value="remote">Remote</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
              <SelectItem value="onsite">Onsite</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterSeniority} onValueChange={setFilterSeniority}>
            <SelectTrigger className="w-36"><SelectValue placeholder="Seniority" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Svi nivoi</SelectItem>
              <SelectItem value="junior">Junior</SelectItem>
              <SelectItem value="mid">Mid</SelectItem>
              <SelectItem value="senior">Senior</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" /></div>
        ) : filteredJobs.length === 0 ? (
          <EmptyState icon={Briefcase} title="Nema rezultata" description="Pokušajte da promenite filtere ili pretragu." />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredJobs.map(({ job, company, score, reasons }) => (
              <JobCard key={job.id} job={job} company={company} score={score} reasons={reasons} linkTo={`/jobs/${job.id}`} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
