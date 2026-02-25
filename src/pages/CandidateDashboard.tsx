import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Layout from '@/components/Layout';
import CandidateProfile from './CandidateProfile';
import JobCard from '@/components/JobCard';
import EmptyState from '@/components/EmptyState';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Bookmark, Search, Briefcase, User, Heart } from 'lucide-react';
import { calculateMatchScore } from '@/lib/matching';
import { useToast } from '@/hooks/use-toast';
import type { Profile, CandidateSkill, CandidateLanguage, JobPost, Bookmark as BookmarkType, Company } from '@/lib/types';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterSeniority, setFilterSeniority] = useState('all');

  const { data: profile } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', user!.id).single();
      return data as unknown as Profile;
    },
    enabled: !!user,
  });

  const { data: skills = [] } = useQuery({
    queryKey: ['skills', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('candidate_skills').select('*').eq('candidate_id', user!.id);
      return (data || []) as unknown as CandidateSkill[];
    },
    enabled: !!user,
  });

  const { data: languages = [] } = useQuery({
    queryKey: ['languages', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('candidate_languages').select('*').eq('candidate_id', user!.id);
      return (data || []) as unknown as CandidateLanguage[];
    },
    enabled: !!user,
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ['active-jobs'],
    queryFn: async () => {
      const { data } = await supabase.from('job_posts').select('*, companies(*)').eq('status', 'active');
      return (data || []) as unknown as (JobPost & { companies: Company })[];
    },
  });

  const { data: bookmarks = [] } = useQuery({
    queryKey: ['bookmarks', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('bookmarks').select('*, job_posts(*, companies(*))').eq('candidate_id', user!.id);
      return (data || []) as unknown as BookmarkType[];
    },
    enabled: !!user,
  });

  const bookmarkIds = useMemo(() => new Set(bookmarks.map(b => b.job_post_id)), [bookmarks]);

  const toggleBookmark = useMutation({
    mutationFn: async (jobId: string) => {
      if (bookmarkIds.has(jobId)) {
        await supabase.from('bookmarks').delete().eq('candidate_id', user!.id).eq('job_post_id', jobId);
      } else {
        await supabase.from('bookmarks').insert({ candidate_id: user!.id, job_post_id: jobId });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookmarks'] }),
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const scoredJobs = useMemo(() => {
    if (!profile) return [];
    return jobs
      .map(job => ({
        job,
        company: job.companies,
        ...calculateMatchScore(profile, skills, languages, job),
      }))
      .sort((a, b) => b.score - a.score);
  }, [jobs, profile, skills, languages]);

  const filteredJobs = useMemo(() => {
    return scoredJobs.filter(j => {
      if (search && !j.job.title.toLowerCase().includes(search.toLowerCase()) &&
        !(j.job.tags as string[])?.some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
      if (filterLocation !== 'all' && j.job.location_type !== filterLocation) return false;
      if (filterSeniority !== 'all' && j.job.seniority !== filterSeniority) return false;
      return true;
    });
  }, [scoredJobs, search, filterLocation, filterSeniority]);

  return (
    <Layout>
      <div className="container py-8">
        <Tabs defaultValue="jobs">
          <TabsList className="mb-6">
            <TabsTrigger value="profile"><User className="h-4 w-4 mr-1" /> Profil</TabsTrigger>
            <TabsTrigger value="jobs"><Briefcase className="h-4 w-4 mr-1" /> Preporučeni oglasi</TabsTrigger>
            <TabsTrigger value="bookmarks"><Heart className="h-4 w-4 mr-1" /> Sačuvano ({bookmarks.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <CandidateProfile />
          </TabsContent>

          <TabsContent value="jobs">
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pretraži po naslovu ili tagu..." className="pl-10" />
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

              {!profile?.full_name && (
                <div className="bg-accent/10 border border-accent/20 rounded-lg p-4 text-sm">
                  💡 Popunite profil u tabu "Profil" i dodajte veštine za bolje rezultate matchovanja.
                </div>
              )}

              {jobsLoading ? (
                <div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" /></div>
              ) : filteredJobs.length === 0 ? (
                <EmptyState icon={Briefcase} title="Nema rezultata" description="Pokušajte da promenite filtere ili popunite profil za bolje matchovanje." />
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {filteredJobs.map(({ job, company, score, reasons }) => (
                    <div key={job.id} className="relative">
                      <JobCard job={job} company={company} score={score} reasons={reasons} linkTo={`/jobs/${job.id}`} />
                      <Button
                        variant="ghost" size="icon"
                        className="absolute top-3 right-3 z-10"
                        onClick={(e) => { e.preventDefault(); toggleBookmark.mutate(job.id); }}
                      >
                        <Bookmark className={`h-4 w-4 ${bookmarkIds.has(job.id) ? 'fill-accent text-accent' : ''}`} />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="bookmarks">
            {bookmarks.length === 0 ? (
              <EmptyState icon={Heart} title="Nema sačuvanih oglasa" description="Kliknite na ikonicu bookmark na oglasima da ih sačuvate." />
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {bookmarks.map(b => {
                  const job = b.job_posts;
                  if (!job) return null;
                  const match = profile ? calculateMatchScore(profile, skills, languages, job as unknown as JobPost) : { score: 0, reasons: [] };
                  return (
                    <div key={b.id} className="relative">
                      <JobCard job={job as unknown as JobPost} company={job.companies as unknown as Company} score={match.score} reasons={match.reasons} linkTo={`/jobs/${job.id}`} />
                      <Button variant="ghost" size="icon" className="absolute top-3 right-3 z-10"
                        onClick={() => toggleBookmark.mutate(b.job_post_id)}>
                        <Bookmark className="h-4 w-4 fill-accent text-accent" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
