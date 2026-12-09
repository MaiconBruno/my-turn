import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

const ADMIN_LINKS = [
  { to: '/usuarios', label: 'Usuários' },
  { to: '/equipes', label: 'Equipes' },
  { to: '/recursos', label: 'Recursos' },
  { to: '/pendencias', label: 'Pendências' },
  { to: '/configuracoes', label: 'Configurações' },
  { to: '/auditoria', label: 'Auditoria' },
] as const;

interface Props {
  isAdmin: boolean;
  onLogout: () => void;
  children: ReactNode;
}

/** Moldura da área logada. O menu por perfil é conforto: quem decide é a API (RNF02). */
export function AppShell({ isAdmin, onLogout, children }: Props) {
  return (
    <>
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b p-4">
        <Link to="/" className="font-semibold">
          Falqon
        </Link>
        <nav
          aria-label="Principal"
          className="order-last flex w-full gap-4 overflow-x-auto text-sm sm:order-none sm:w-auto"
        >
          {isAdmin &&
            ADMIN_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="whitespace-nowrap text-muted-foreground"
                activeProps={{ className: 'font-medium text-foreground' }}
              >
                {link.label}
              </Link>
            ))}
        </nav>
        <Button variant="outline" size="sm" className="ml-auto" onClick={onLogout}>
          Sair
        </Button>
      </header>
      {children}
    </>
  );
}
