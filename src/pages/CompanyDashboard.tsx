import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import EmptyState from '@/components/EmptyState';
import TagInput from '@/components/TagInput';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Users, Briefcase, MapPin, Archive } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import type { Company, JobPost } from '@/lib/types';

export default function CompanyDashboard() {
  const { companyId } = useParams<{ companyId: string }>();
  const { user, role } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<any>({
    title: '', description: '', seniority: 'mid', job_type: 'full-time',
    location_type: 'onsite', location_city: '', location_country: '',
    salary_min: '', salary_max: '', years_exp_min: 0, education: '',
    required_skills: [] as string[], nice_skills: [] as string[],
    technologies: [] as string[], languages: [] as string[], tags: [] as string[],
  });

  const { data: company } = useQuery({
    queryKey: ['company', companyId],
    queryFn: async () => {
      const { data } = await supabase.from('companies').select('*').eq('id', companyId!).single();
      return data as unknown as Company;
    },
    enabled: !!companyId,
  });

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ['company-jobs', companyId],
    queryFn: async () => {
      const { data } = await supabase.from('job_posts').select('*').eq('company_id', companyId!).order('created_at', { ascending: false });
      return (data || []) as unknown as JobPost[];
    },
    enabled: !!companyId,
  });

  const isOwner = role === 'company';

  const createJob = useMutation({
    mutationFn: async () => {
      if (!form.title.trim()) throw new Error('Naslov je obavezan');
      const { error } = await supabase.from('job_posts').insert({
        company_id: companyId!,
        title: form.title,
        description: form.description,
        seniority: form.seniority,
        job_type: form.job_type,
        location_type: form.location_type,
        location_city: form.location_city,
        location_country: form.location_country,
        salary_min: form.salary_min ? parseInt(form.salary_min) : null,
        salary_max: form.salary_max ? parseInt(form.salary_max) : null,
        years_exp_min: form.years_exp_min || 0,
        education: form.education,
        required_skills: form.required_skills,
        nice_skills: form.nice_skills,
        technologies: form.technologies,
        languages: form.languages,
        tags: form.tags,
        status: 'active',
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['company-jobs'] });
      setDialogOpen(false);
      setForm({ title: '', description: '', seniority: 'mid', job_type: 'full-time', location_type: 'onsite', location_city: '', location_country: '', salary_min: '', salary_max: '', years_exp_min: 0, education: '', required_skills: [], nice_skills: [], technologies: [], languages: [], tags: [] });
      toast({ title: 'Oglas kreiran!' });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const toggleStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await supabase.from('job_posts').update({ status: status === 'active' ? 'closed' : 'active' }).eq('id', id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['company-jobs'] }),
  });

  if (!user || role !== 'company') {
    return (
      <Layout>
        <div className="container py-16 text-center">
          <p className="text-muted-foreground">Morate biti prijavljeni kao kompanija da biste pristupili ovoj stranici.</p>
          <Link to="/auth"><Button className="mt-4">Prijava</Button></Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8">
        {company && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold">{company.name}</h1>
            <p className="text-muted-foreground">{company.description}</p>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold">Oglasi ({jobs.length})</h2>
          {isOwner && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button><Plus className="h-4 w-4 mr-2" /> Novi oglas</Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Kreiraj oglas za posao</DialogTitle></DialogHeader>
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div><Label>Naslov *</Label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="npr. Senior Frontend Developer" /></div>
                    <div>
                      <Label>Seniority</Label>
                      <Select value={form.seniority} onValueChange={v => setForm({ ...form, seniority: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="junior">Junior</SelectItem>
                          <SelectItem value="mid">Mid</SelectItem>
                          <SelectItem value="senior">Senior</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Tip posla</Label>
                      <Select value={form.job_type} onValueChange={v => setForm({ ...form, job_type: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="full-time">Full-time</SelectItem>
                          <SelectItem value="part-time">Part-time</SelectItem>
                          <SelectItem value="internship">Internship</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Lokacija tip</Label>
                      <Select value={form.location_type} onValueChange={v => setForm({ ...form, location_type: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="onsite">Onsite</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                          <SelectItem value="remote">Remote</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div><Label>Grad</Label><Input value={form.location_city} onChange={e => setForm({ ...form, location_city: e.target.value })} /></div>
                    <div><Label>Država</Label><Input value={form.location_country} onChange={e => setForm({ ...form, location_country: e.target.value })} /></div>
                    <div><Label>Min. plata (€)</Label><Input type="number" value={form.salary_min} onChange={e => setForm({ ...form, salary_min: e.target.value })} /></div>
                    <div><Label>Max. plata (€)</Label><Input type="number" value={form.salary_max} onChange={e => setForm({ ...form, salary_max: e.target.value })} /></div>
                    <div><Label>Min. godina iskustva</Label><Input type="number" min={0} value={form.years_exp_min} onChange={e => setForm({ ...form, years_exp_min: parseInt(e.target.value) || 0 })} /></div>
                    <div><Label>Obrazovanje</Label><Input value={form.education} onChange={e => setForm({ ...form, education: e.target.value })} /></div>
                  </div>
                  <div><Label>Opis</Label><Textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} /></div>
                  <div><Label>Obavezne veštine</Label><TagInput tags={form.required_skills} onChange={v => setForm({ ...form, required_skills: v })} placeholder="npr. React, TypeScript" /></div>
                  <div><Label>Poželjne veštine</Label><TagInput tags={form.nice_skills} onChange={v => setForm({ ...form, nice_skills: v })} /></div>
                  <div><Label>Tehnologije</Label><TagInput tags={form.technologies} onChange={v => setForm({ ...form, technologies: v })} /></div>
                  <div><Label>Jezici</Label><TagInput tags={form.languages} onChange={v => setForm({ ...form, languages: v })} placeholder="npr. English, Serbian" /></div>
                  <div><Label>Tagovi/Oblast</Label><TagInput tags={form.tags} onChange={v => setForm({ ...form, tags: v })} placeholder="npr. frontend, backend" /></div>
                  <Button onClick={() => createJob.mutate()} disabled={createJob.isPending} className="w-full">
                    {createJob.isPending ? 'Kreiranje...' : 'Kreiraj oglas'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" /></div>
        ) : jobs.length === 0 ? (
          <EmptyState icon={Briefcase} title="Nema oglasa" description="Kreirajte prvi oglas klikom na dugme iznad." />
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <Card key={job.id} className="animate-fade-in">
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{job.title}</h3>
                      <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>{job.status}</Badge>
                    </div>
                    <div className="flex gap-2 mt-1 text-sm text-muted-foreground">
                      <span>{job.seniority}</span>·<span>{job.job_type}</span>·
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location_type}{job.location_city ? ` · ${job.location_city}` : ''}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/company/${companyId}/jobs/${job.id}/candidates`}>
                      <Button variant="outline" size="sm"><Users className="h-4 w-4 mr-1" /> Kandidati</Button>
                    </Link>
                    {isOwner && (
                      <Button variant="ghost" size="sm" onClick={() => toggleStatus.mutate({ id: job.id, status: job.status })}>
                        <Archive className="h-4 w-4 mr-1" /> {job.status === 'active' ? 'Zatvori' : 'Aktiviraj'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
