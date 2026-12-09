import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

const EVERYONE = ['admin', 'manager', 'collaborator'];

const LINKS = [
  { to: '/recursos', label: 'Recursos', roles: EVERYONE },
  { to: '/reservas', label: 'Reservas', roles: EVERYONE },
  { to: '/usuarios', label: 'Usuários', roles: ['admin', 'manager'] },
  { to: '/equipes', label: 'Equipes', roles: ['admin', 'manager'] },
  { to: '/pendencias', label: 'Pendências', roles: ['admin', 'manager'] },
  { to: '/configuracoes', label: 'Configurações', roles: ['admin'] },
  { to: '/auditoria', label: 'Auditoria', roles: ['admin'] },
  { to: '/perfil', label: 'Perfil', roles: EVERYONE },
] as const;

interface Props {
  role?: string;
  onLogout: () => void;
  children: ReactNode;
  /** Ações do cabeçalho, como o sininho. */
  actions?: ReactNode;
}

/** Moldura da área logada. O menu por perfil é conforto: quem decide é a API (RNF02). */
export function AppShell({ role, onLogout, actions, children }: Props) {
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
          {LINKS.filter((link) => (link.roles as readonly string[]).includes(role ?? '')).map(
            (link) => (
              <Link
                key={link.to}
                to={link.to}
                className="whitespace-nowrap text-muted-foreground"
                activeProps={{ className: 'font-medium text-foreground' }}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {actions}
          <Button variant="outline" size="sm" onClick={onLogout}>
            Sair
          </Button>
        </div>
      </header>
      {children}
    </>
  );
}
