import { Link } from '@tanstack/react-router';
import {
  CalendarCheck,
  Inbox,
  LogOut,
  Menu,
  Package,
  ScrollText,
  Settings,
  UserRound,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useState, type ComponentType, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

const EVERYONE = ['admin', 'manager', 'collaborator'];

type Icon = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>;

const LINKS: ReadonlyArray<{ to: string; label: string; roles: readonly string[]; icon: Icon }> = [
  { to: '/recursos', label: 'Recursos', roles: EVERYONE, icon: Package },
  { to: '/reservas', label: 'Reservas', roles: EVERYONE, icon: CalendarCheck },
  { to: '/usuarios', label: 'Usuários', roles: ['admin', 'manager'], icon: Users },
  { to: '/equipes', label: 'Equipes', roles: ['admin', 'manager'], icon: UsersRound },
  { to: '/pendencias', label: 'Pendências', roles: ['admin', 'manager'], icon: Inbox },
  { to: '/configuracoes', label: 'Configurações', roles: ['admin'], icon: Settings },
  { to: '/auditoria', label: 'Auditoria', roles: ['admin'], icon: ScrollText },
  { to: '/perfil', label: 'Perfil', roles: EVERYONE, icon: UserRound },
];

interface Props {
  role?: string;
  /** Nome de quem está logado, para a saudação do menu. */
  userName?: string;
  onLogout: () => void;
  children: ReactNode;
  /** Ações da barra superior, como o sininho. Aparecem uma única vez, em qualquer tamanho de tela. */
  actions?: ReactNode;
}

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onNavigate}
      className="flex items-center gap-2 text-lg font-semibold tracking-tight"
    >
      {/* A mesma marca do ícone da aba; decorativa, o nome vem em texto. */}
      <img src="/favicon.svg" alt="" className="size-7 shrink-0" />
      Falqon My Turn
    </Link>
  );
}

function Greeting({ name }: { name?: string }) {
  if (!name) return null;
  return <p className="px-3 text-sm text-muted-foreground wrap-anywhere">Olá, {name}</p>;
}

/** Lista de navegação. Ícones são decorativos (aria-hidden), então o nome do link é só o texto. */
function NavLinks({ role, onNavigate }: { role?: string; onNavigate?: () => void }) {
  const visible = LINKS.filter((link) => link.roles.includes(role ?? ''));
  return (
    <nav aria-label="Principal" className="flex flex-col gap-1">
      {visible.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          activeProps={{ className: 'bg-muted font-medium text-foreground' }}
        >
          <Icon className="size-4 shrink-0" aria-hidden />
          {label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Moldura da área logada: sidebar fixa no desktop e menu em folha (Sheet) no celular.
 * O menu por perfil é conforto: quem decide o que pode é a API (RNF02).
 */
export function AppShell({ role, userName, onLogout, actions, children }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 bg-card p-4 shadow-card lg:flex">
        <Brand />
        <Greeting name={userName} />
        <NavLinks role={role} />
        <div className="mt-auto">
          <Button variant="outline" size="sm" className="w-full" onClick={onLogout}>
            <LogOut aria-hidden />
            Sair
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 p-3 sm:p-4">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="Abrir menu">
                <Menu aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              showCloseButton={false}
              className="flex w-72 flex-col gap-6 p-4"
            >
              <SheetHeader className="flex-row items-center justify-between p-0">
                <SheetTitle>
                  <Brand
                    onNavigate={() => {
                      setOpen(false);
                    }}
                  />
                </SheetTitle>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon" aria-label="Fechar menu">
                    <X aria-hidden />
                  </Button>
                </SheetClose>
                <SheetDescription className="sr-only">Menu de navegação</SheetDescription>
              </SheetHeader>
              <Greeting name={userName} />
              <NavLinks
                role={role}
                onNavigate={() => {
                  setOpen(false);
                }}
              />
              <div className="mt-auto">
                <Button variant="outline" size="sm" className="w-full" onClick={onLogout}>
                  <LogOut aria-hidden />
                  Sair
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <div className="ml-auto flex items-center gap-2">{actions}</div>
        </header>
        {children}
      </div>
    </div>
  );
}
