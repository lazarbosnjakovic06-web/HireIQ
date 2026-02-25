import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Briefcase, User, LogOut, Building2, Search } from 'lucide-react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, role, companyId, signOut } = useAuth();
  const location = useLocation();

  return (
    <div className='min-h-screen bg-background'>
      <header className='border-b bg-card sticky top-0 z-50'>
        <div className='container flex h-16 items-center justify-between'>
          <Link
            to='/'
            className='flex items-center gap-2 font-bold text-xl text-foreground'
          >
            <Briefcase className='h-6 w-6 text-accent' />
            HireIQ
          </Link>
          <nav className='flex items-center gap-2'>
            <Link to='/jobs'>
              <Button
                variant={location.pathname === '/jobs' ? 'default' : 'ghost'}
                size='sm'
              >
                <Search className='h-4 w-4 mr-1' /> Oglasi
              </Button>
            </Link>
            {user ? (
              <>
                {role === 'candidate' && (
                  <Link to='/candidate'>
                    <Button
                      variant={
                        location.pathname.startsWith('/candidate')
                          ? 'default'
                          : 'ghost'
                      }
                      size='sm'
                    >
                      <User className='h-4 w-4 mr-1' /> Moj profil
                    </Button>
                  </Link>
                )}
                {role === 'company' && companyId && (
                  <Link to={`/company/${companyId}`}>
                    <Button
                      variant={
                        location.pathname.startsWith('/company')
                          ? 'default'
                          : 'ghost'
                      }
                      size='sm'
                    >
                      <Building2 className='h-4 w-4 mr-1' /> Dashboard
                    </Button>
                  </Link>
                )}
                <Button variant='ghost' size='sm' onClick={signOut}>
                  <LogOut className='h-4 w-4 mr-1' /> Odjava
                </Button>
              </>
            ) : (
              <Link to='/auth'>
                <Button size='sm'>Prijava</Button>
              </Link>
            )}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
