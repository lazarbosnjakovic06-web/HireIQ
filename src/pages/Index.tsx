import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Target, Zap, Shield, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Pametno matchovanje',
    desc: 'Algoritam upoređuje veštine, iskustvo, lokaciju i preferencije za optimalne rezultate.',
  },
  {
    icon: Zap,
    title: 'Trenutni rezultati',
    desc: 'Match score 0–100 sa detaljnim obrazloženjem za svaku preporuku.',
  },
  {
    icon: Shield,
    title: 'Transparentnost',
    desc: 'Vidite tačno zašto ste dobili određeni score — bez crne kutije.',
  },
];

export default function Index() {
  return (
    <Layout>
      <section className='hero-gradient text-primary-foreground'>
        <div className='container py-24 md:py-32 text-center space-y-8'>
          <h1 className='text-4xl md:text-6xl font-bold tracking-tight max-w-3xl mx-auto leading-tight'>
            Pronađite savršen <span className='text-accent'>match</span> za
            karijeru
          </h1>
          <p className='text-lg md:text-xl text-primary-foreground/80 max-w-2xl mx-auto'>
            HireIQ povezuje kandidate i kompanije kroz inteligentno poređenje
            veština, iskustva i preferencija.
          </p>
          <div className='flex flex-col sm:flex-row gap-4 justify-center'>
            <Link to='/auth'>
              <Button
                size='lg'
                className='bg-accent text-accent-foreground hover:bg-accent/90 min-w-48'
              >
                Registruj se kao kandidat
              </Button>
            </Link>
            <Link to='/jobs'>
              <Button
                size='lg'
                variant='outline'
                className='bg-primary-foreground/10 border-primary-foreground/30 text-primary-foreground hover:bg-transparent min-w-48'
              >
                Pregled oglasa <ArrowRight className='h-4 w-4 ml-2' />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className='container py-16 md:py-24'>
        <h2 className='text-2xl md:text-3xl font-bold text-center mb-12'>
          Kako funkcioniše
        </h2>
        <div className='grid md:grid-cols-3 gap-6'>
          {features.map((f, i) => (
            <Card
              key={i}
              className='text-center animate-fade-in'
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <CardHeader>
                <div className='mx-auto w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mb-3'>
                  <f.icon className='h-6 w-6 text-accent' />
                </div>
                <CardTitle className='text-lg'>{f.title}</CardTitle>
                <CardDescription>{f.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <footer className='border-t py-8 text-center text-sm text-muted-foreground'>
        <p>© 2026 HireIQ. Platforma za preselekciju kandidata.</p>
      </footer>
    </Layout>
  );
}
