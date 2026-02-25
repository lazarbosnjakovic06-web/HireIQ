import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import TagInput from '@/components/TagInput';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, Plus, Save } from 'lucide-react';
import type { Profile, CandidateSkill, CandidateLanguage, SkillLevel } from '@/lib/types';

export default function CandidateProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', user!.id).single();
      if (error) throw error;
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

  const [form, setForm] = useState<Partial<Profile>>({});
  const [newSkill, setNewSkill] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>('intermediate');
  const [newLang, setNewLang] = useState('');
  const [newLangProf, setNewLangProf] = useState('conversational');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  const updateField = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  const saveProfile = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('profiles').update({
        full_name: form.full_name || '',
        location: form.location || '',
        relocation: form.relocation || false,
        remote_pref: form.remote_pref || 'onsite',
        seniority: form.seniority || 'junior',
        years_experience: form.years_experience || 0,
        education: form.education || '',
        linkedin: form.linkedin || '',
        github: form.github || '',
        portfolio: form.portfolio || '',
        desired_positions: form.desired_positions || [],
        desired_tags: form.desired_tags || [],
        job_type_pref: form.job_type_pref || 'full-time',
        min_salary: form.min_salary || null,
        about: form.about || '',
      }).eq('id', user!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile'] });
      toast({ title: 'Profil sačuvan!' });
    },
    onError: (e: any) => toast({ title: 'Greška', description: e.message, variant: 'destructive' }),
  });

  const addSkill = async () => {
    if (!newSkill.trim()) return;
    const { error } = await supabase.from('candidate_skills').insert({ candidate_id: user!.id, skill: newSkill.trim(), level: newSkillLevel });
    if (error) { toast({ title: 'Greška', description: error.message, variant: 'destructive' }); return; }
    setNewSkill('');
    qc.invalidateQueries({ queryKey: ['skills'] });
  };

  const removeSkill = async (id: string) => {
    await supabase.from('candidate_skills').delete().eq('id', id);
    qc.invalidateQueries({ queryKey: ['skills'] });
  };

  const addLanguage = async () => {
    if (!newLang.trim()) return;
    const { error } = await supabase.from('candidate_languages').insert({ candidate_id: user!.id, language: newLang.trim(), proficiency: newLangProf });
    if (error) { toast({ title: 'Greška', description: error.message, variant: 'destructive' }); return; }
    setNewLang('');
    qc.invalidateQueries({ queryKey: ['languages'] });
  };

  const removeLanguage = async (id: string) => {
    await supabase.from('candidate_languages').delete().eq('id', id);
    qc.invalidateQueries({ queryKey: ['languages'] });
  };

  const uploadCV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') {
      toast({ title: 'Samo PDF fajlovi', variant: 'destructive' });
      return;
    }
    setUploading(true);
    const path = `${user!.id}/cv.pdf`;
    const { error: uploadError } = await supabase.storage.from('cvs').upload(path, file, { upsert: true });
    if (uploadError) {
      toast({ title: 'Greška pri uploadu', description: uploadError.message, variant: 'destructive' });
      setUploading(false);
      return;
    }
    const { data: urlData } = supabase.storage.from('cvs').getPublicUrl(path);
    await supabase.from('profiles').update({ cv_url: urlData.publicUrl }).eq('id', user!.id);
    qc.invalidateQueries({ queryKey: ['profile'] });
    setUploading(false);
    toast({ title: 'CV otpremljen!' });
  };

  if (isLoading) return <div className="flex justify-center py-8"><div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader><CardTitle>Osnovni podaci</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div><Label>Puno ime</Label><Input value={form.full_name || ''} onChange={e => updateField('full_name', e.target.value)} /></div>
            <div><Label>Email</Label><Input value={form.email || ''} disabled /></div>
            <div><Label>Lokacija</Label><Input value={form.location || ''} onChange={e => updateField('location', e.target.value)} placeholder="npr. Belgrade, Serbia" /></div>
            <div className="flex items-end gap-4">
              <div className="flex items-center gap-2">
                <Checkbox checked={form.relocation || false} onCheckedChange={v => updateField('relocation', v)} id="relocation" />
                <Label htmlFor="relocation">Spreman na relokaciju</Label>
              </div>
            </div>
            <div>
              <Label>Remote preferencija</Label>
              <Select value={form.remote_pref || 'onsite'} onValueChange={v => updateField('remote_pref', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="onsite">Onsite</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                  <SelectItem value="remote">Remote</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Seniority</Label>
              <Select value={form.seniority || 'junior'} onValueChange={v => updateField('seniority', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="junior">Junior</SelectItem>
                  <SelectItem value="mid">Mid</SelectItem>
                  <SelectItem value="senior">Senior</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Godine iskustva</Label><Input type="number" min={0} value={form.years_experience ?? 0} onChange={e => updateField('years_experience', parseInt(e.target.value) || 0)} /></div>
            <div>
              <Label>Tip posla</Label>
              <Select value={form.job_type_pref || 'full-time'} onValueChange={v => updateField('job_type_pref', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Min. plata (€/mes.)</Label><Input type="number" min={0} value={form.min_salary ?? ''} onChange={e => updateField('min_salary', e.target.value ? parseInt(e.target.value) : null)} placeholder="Opciono" /></div>
            <div><Label>Obrazovanje</Label><Input value={form.education || ''} onChange={e => updateField('education', e.target.value)} placeholder="npr. BSc Computer Science" /></div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            <div><Label>LinkedIn</Label><Input value={form.linkedin || ''} onChange={e => updateField('linkedin', e.target.value)} placeholder="https://linkedin.com/in/..." /></div>
            <div><Label>GitHub</Label><Input value={form.github || ''} onChange={e => updateField('github', e.target.value)} placeholder="https://github.com/..." /></div>
            <div><Label>Portfolio</Label><Input value={form.portfolio || ''} onChange={e => updateField('portfolio', e.target.value)} placeholder="https://..." /></div>
          </div>
          <div><Label>O meni</Label><Textarea value={form.about || ''} onChange={e => updateField('about', e.target.value)} placeholder="Kratko o vama..." rows={3} /></div>
          <div><Label>Željene pozicije</Label><TagInput tags={form.desired_positions || []} onChange={v => updateField('desired_positions', v)} placeholder="npr. Frontend Developer" /></div>
          <div><Label>Oblasti (tagovi za matching)</Label><TagInput tags={form.desired_tags || []} onChange={v => updateField('desired_tags', v)} placeholder="npr. frontend, backend, data" /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Veštine</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {skills.map(s => (
                <Badge key={s.id} variant="secondary" className="gap-1 py-1">
                  {s.skill} <span className="text-muted-foreground">({s.level})</span>
                  <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => removeSkill(s.id)} />
                </Badge>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <Input value={newSkill} onChange={e => setNewSkill(e.target.value)} placeholder="Nova veština" className="flex-1"
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
            <Select value={newSkillLevel} onValueChange={v => setNewSkillLevel(v as SkillLevel)}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={addSkill}><Plus className="h-4 w-4" /></Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Jezici</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {languages.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {languages.map(l => (
                <Badge key={l.id} variant="secondary" className="gap-1 py-1">
                  {l.language} <span className="text-muted-foreground">({l.proficiency})</span>
                  <X className="h-3 w-3 cursor-pointer hover:text-destructive" onClick={() => removeLanguage(l.id)} />
                </Badge>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <Input value={newLang} onChange={e => setNewLang(e.target.value)} placeholder="Jezik" className="flex-1"
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addLanguage())} />
            <Select value={newLangProf} onValueChange={setNewLangProf}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="conversational">Conversational</SelectItem>
                <SelectItem value="fluent">Fluent</SelectItem>
                <SelectItem value="native">Native</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={addLanguage}><Plus className="h-4 w-4" /></Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>CV (PDF)</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {profile?.cv_url && (
            <div className="flex items-center gap-2">
              <Badge variant="outline">CV otpremljen</Badge>
              <a href={profile.cv_url} target="_blank" rel="noopener noreferrer" className="text-sm text-accent underline">Pogledaj CV</a>
            </div>
          )}
          <div>
            <Label htmlFor="cv-upload" className="cursor-pointer">
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-accent transition-colors">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">{uploading ? 'Otpremanje...' : 'Kliknite da otpremite PDF'}</p>
              </div>
            </Label>
            <input id="cv-upload" type="file" accept=".pdf" onChange={uploadCV} className="hidden" disabled={uploading} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={() => saveProfile.mutate()} disabled={saveProfile.isPending} size="lg">
          <Save className="h-4 w-4 mr-2" /> {saveProfile.isPending ? 'Čuvanje...' : 'Sačuvaj profil'}
        </Button>
      </div>
    </div>
  );
}
