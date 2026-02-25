import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import CandidateCard from '@/components/CandidateCard';
import EmptyState from '@/components/EmptyState';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Search, Users } from 'lucide-react';
import { calculateMatchScore } from '@/lib/matching';
import type { Profile, CandidateSkill, CandidateLanguage, JobPost } from '@/lib/types';

export default function CompanyJobCandidates() {
  const { companyId, jobId } = useParams<{ companyId: string; jobId: string }>();
  const [search, setSearch] = useState('');
  const [filterSeniority, setFilterSeniority] = useState('all');

  const { data: job } = useQuery({
    queryKey: ['job', jobId],
    queryFn: async () => {
      const { data } = await supabase.from('job_posts').select('*, companies(*)').eq('id', jobId!).single();
      return data as unknown as JobPost;
    },
    enabled: !!jobId,
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ['all-profiles'],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('*');
      return (data || []) as unknown as Profile[];
    },
  });

  const { data: allSkills = [] } = useQuery({
    queryKey: ['all-skills'],
    queryFn: async () => {
      const { data } = await supabase.from('candidate_skills').select('*');
      return (data || []) as unknown as CandidateSkill[];
    },
  });

  const { data: allLanguages = [] } = useQuery({
    queryKey: ['all-languages'],
    queryFn: async () => {
      const { data } = await supabase.from('candidate_languages').select('*');
      return (data || []) as unknown as CandidateLanguage[];
    },
  });

  const scored = useMemo(() => {
    if (!job) return [];
    return profiles
      .filter(p => p.full_name) // skip empty profiles
      .map(profile => {
        const pSkills = allSkills.filter(s => s.candidate_id === profile.id);
        const pLangs = allLanguages.filter(l => l.candidate_id === profile.id);
        const match = calculateMatchScore(profile, pSkills, pLangs, job);
        return { profile, skills: pSkills, match };
      })
      .sort((a, b) => b.match.score - a.match.score);
  }, [job, profiles, allSkills, allLanguages]);

  const filtered = useMemo(() => {
    return scored.filter(c => {
      if (search) {
        const s = search.toLowerCase();
        const skillMatch = c.skills.some(sk => sk.skill.toLowerCase().includes(s));
        const nameMatch = c.profile.full_name.toLowerCase().includes(s);
        if (!skillMatch && !nameMatch) return false;
      }
      if (filterSeniority !== 'all' && c.profile.seniority !== filterSeniority) return false;
      return true;
    });
  }, [scored, search, filterSeniority]);

  return (
    <Layout>
      <div className="container py-8">
        <Link to={`/company/${companyId}`}>
          <Button variant="ghost" size="sm" className="mb-4"><ArrowLeft className="h-4 w-4 mr-1" /> Nazad</Button>
        </Link>

        {job && (
          <div className="mb-6">
            <h1 className="text-2xl font-bold">{job.title}</h1>
            <p className="text-muted-foreground">Kandidati za ovaj oglas — sortirani po match score</p>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pretraži po imenu ili veštini..." className="pl-10" />
          </div>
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

        {filtered.length === 0 ? (
          <EmptyState icon={Users} title="Nema kandidata" description="Trenutno nema kandidata koji odgovaraju ovom oglasu. Kandidati treba da popune profile." />
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{filtered.length} kandidat(a)</p>
            {filtered.map(c => (
              <CandidateCard key={c.profile.id} profile={c.profile} skills={c.skills} match={c.match} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
