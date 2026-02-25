import { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Layout from '@/components/Layout';
import MatchScoreBadge from '@/components/MatchScoreBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, MapPin, Clock, Briefcase, DollarSign, GraduationCap, Calendar, Bookmark, Check } from 'lucide-react';
import { calculateMatchScore } from '@/lib/matching';
import { useToast } from '@/hooks/use-toast';
import type { Profile, CandidateSkill, CandidateLanguage, JobPost, Company } from '@/lib/types';

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: async () => {
      const { data } = await supabase.from('job_posts').select('*, companies(*)').eq('id', id!).single();
      return data as unknown as JobPost & { companies: Company };
    },
    enabled: !!id,
  });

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

  const { data: bookmarks = [] } = useQuery({
    queryKey: ['bookmarks', user?.id],
    queryFn: async () => {
      const { data } = await supabase.from('bookmarks').select('*').eq('candidate_id', user!.id);
      return (data || []) as unknown as { job_post_id: string }[];
    },
    enabled: !!user,
  });

  const isBookmarked = bookmarks.some(b => b.job_post_id === id);

  const toggleBookmark = useMutation({
    mutationFn: async () => {
      if (isBookmarked) {
        await supabase.from('bookmarks').delete().eq('candidate_id', user!.id).eq('job_post_id', id!);
      } else {
        await supabase.from('bookmarks').insert({ candidate_id: user!.id, job_post_id: id! });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookmarks'] }),
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const match = useMemo(() => {
    if (!profile || !job) return null;
    return calculateMatchScore(profile, skills, languages, job);
  }, [profile, skills, languages, job]);

  if (isLoading) return <Layout><div className="flex justify-center py-16"><div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" /></div></Layout>;
  if (!job) return <Layout><div className="container py-16 text-center text-muted-foreground">Oglas nije pronađen.</div></Layout>;

  const company = job.companies;

  return (
    <Layout>
      <div className="container py-8 max-w-3xl">
        <Link to="/candidate">
          <Button variant="ghost" size="sm" className="mb-4"><ArrowLeft className="h-4 w-4 mr-1" /> Nazad</Button>
        </Link>

        <Card className="animate-fade-in">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-2xl">{job.title}</CardTitle>
                <p className="text-muted-foreground mt-1">{company?.name}{company?.location ? ` · ${company.location}` : ''}</p>
              </div>
              {match && <MatchScoreBadge score={match.score} size="lg" />}
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              <Badge variant="outline"><MapPin className="h-3 w-3 mr-1" />{job.location_type}{job.location_city ? ` · ${job.location_city}, ${job.location_country}` : ''}</Badge>
              <Badge variant="outline"><Clock className="h-3 w-3 mr-1" />{job.job_type}</Badge>
              <Badge variant="outline"><Briefcase className="h-3 w-3 mr-1" />{job.seniority}</Badge>
              {job.salary_min && <Badge variant="outline"><DollarSign className="h-3 w-3 mr-1" />€{job.salary_min}{job.salary_max ? `–${job.salary_max}` : '+'}/mes.</Badge>}
              {job.education && <Badge variant="outline"><GraduationCap className="h-3 w-3 mr-1" />{job.education}</Badge>}
              <Badge variant="outline"><Calendar className="h-3 w-3 mr-1" />Min. {job.years_exp_min} god.</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {job.description && <div><h3 className="font-semibold mb-2">Opis</h3><p className="text-sm text-muted-foreground whitespace-pre-wrap">{job.description}</p></div>}

            <Separator />

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-semibold mb-2">Obavezne veštine</h3>
                <div className="flex flex-wrap gap-1">
                  {(job.required_skills as string[])?.map((s, i) => (
                    <Badge key={i} variant={skills.some(sk => sk.skill.toLowerCase() === s.toLowerCase()) ? 'default' : 'secondary'}>{s}</Badge>
                  ))}
                </div>
              </div>
              {(job.nice_skills as string[])?.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-2">Poželjne veštine</h3>
                  <div className="flex flex-wrap gap-1">
                    {(job.nice_skills as string[]).map((s, i) => <Badge key={i} variant="outline">{s}</Badge>)}
                  </div>
                </div>
              )}
            </div>

            {(job.technologies as string[])?.length > 0 && (
              <div><h3 className="font-semibold mb-2">Tehnologije</h3><div className="flex flex-wrap gap-1">{(job.technologies as string[]).map((t, i) => <Badge key={i} variant="secondary">{t}</Badge>)}</div></div>
            )}

            {(job.languages as string[])?.length > 0 && (
              <div><h3 className="font-semibold mb-2">Jezici</h3><div className="flex flex-wrap gap-1">{(job.languages as string[]).map((l, i) => <Badge key={i} variant="outline">{l}</Badge>)}</div></div>
            )}

            {(job.tags as string[])?.length > 0 && (
              <div><h3 className="font-semibold mb-2">Oblast</h3><div className="flex flex-wrap gap-1">{(job.tags as string[]).map((t, i) => <Badge key={i} variant="secondary">{t}</Badge>)}</div></div>
            )}

            {match && match.reasons.length > 0 && (
              <>
                <Separator />
                <div>
                  <h3 className="font-semibold mb-2">Match razlozi</h3>
                  <div className="space-y-1">
                    {match.reasons.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-success shrink-0" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {user && (
              <div className="flex gap-3 pt-4">
                <Button onClick={() => toggleBookmark.mutate()} variant={isBookmarked ? 'default' : 'outline'}>
                  <Bookmark className={`h-4 w-4 mr-2 ${isBookmarked ? 'fill-current' : ''}`} />
                  {isBookmarked ? 'Sačuvano' : 'Sačuvaj oglas'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
