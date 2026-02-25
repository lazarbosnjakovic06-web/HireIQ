import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';

export default function Auth() {
  const { signIn, signUp, user, role, companyId, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && role) {
      if (role === 'company' && companyId) {
        navigate(`/company/${companyId}`, { replace: true });
      } else if (role === 'candidate') {
        navigate('/candidate', { replace: true });
      }
    }
  }, [user, role, companyId, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>, mode: 'login' | 'register') => {
    e.preventDefault();
    setSubmitting(true);
    const form = new FormData(e.currentTarget);
    const email = form.get('email') as string;
    const password = form.get('password') as string;

    if (!email || !password) {
      toast({ title: 'Greška', description: 'Popunite sva polja.', variant: 'destructive' });
      setSubmitting(false);
      return;
    }

    if (password.length < 6) {
      toast({ title: 'Greška', description: 'Lozinka mora imati bar 6 karaktera.', variant: 'destructive' });
      setSubmitting(false);
      return;
    }

    const { error } = mode === 'login' ? await signIn(email, password) : await signUp(email, password);
    setSubmitting(false);

    if (error) {
      toast({ title: 'Greška', description: error.message, variant: 'destructive' });
    } else if (mode === 'register') {
      toast({ title: 'Registracija uspešna!' });
      navigate('/candidate');
    }
    // For login, the useEffect will handle redirect based on role
  };

  const FormFields = ({ mode }: { mode: 'login' | 'register' }) => (
    <form onSubmit={(e) => handleSubmit(e, mode)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor={`${mode}-email`}>Email</Label>
        <Input id={`${mode}-email`} name="email" type="email" placeholder="vas@email.com" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${mode}-password`}>Lozinka</Label>
        <Input id={`${mode}-password`} name="password" type="password" placeholder="••••••" required minLength={6} />
      </div>
      <Button type="submit" className="w-full" disabled={submitting}>
        {submitting ? 'Učitavanje...' : mode === 'login' ? 'Prijavi se' : 'Registruj se kao kandidat'}
      </Button>
    </form>
  );

  if (loading) {
    return <Layout><div className="flex justify-center py-16"><div className="animate-spin h-8 w-8 border-4 border-accent border-t-transparent rounded-full" /></div></Layout>;
  }

  return (
    <Layout>
      <div className="container flex items-center justify-center py-16 md:py-24">
        <Card className="w-full max-w-md animate-fade-in">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Dobrodošli</CardTitle>
            <CardDescription>Prijavite se kao kandidat ili kompanija</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="login">Prijava</TabsTrigger>
                <TabsTrigger value="register">Registracija</TabsTrigger>
              </TabsList>
              <TabsContent value="login"><FormFields mode="login" /></TabsContent>
              <TabsContent value="register">
                <FormFields mode="register" />
                <p className="text-xs text-muted-foreground text-center mt-3">
                  Registracija je samo za kandidate. Kompanijski nalozi su predefinisani.
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
