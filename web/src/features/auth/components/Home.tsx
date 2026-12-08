import { useSuspenseQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { useLogout, sessionQuery } from '../queries';

const ROLES = { admin: 'Administrador', manager: 'Gerente', collaborator: 'Colaborador' };

/** Página inicial provisória: as telas de recursos e reservas chegam na fase 5. */
export function Home() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const logout = useLogout();

  return (
    <>
      <header className="flex items-center justify-between gap-4 border-b p-4">
        <span className="font-semibold">Falqon</span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            logout.mutate();
          }}
        >
          Sair
        </Button>
      </header>
      <main className="mx-auto flex max-w-md flex-col gap-2 p-6">
        <h1 className="text-2xl font-semibold">Olá, {user?.name}</h1>
        <p className="text-muted-foreground">{user && ROLES[user.role]}</p>
        {user?.isBlocked && (
          <p role="status" className="text-destructive">
            Sua conta está bloqueada para novas reservas.
          </p>
        )}
        <p className="text-muted-foreground">
          Reserva de salas, estações de trabalho, veículos e equipamentos: em construção.
        </p>
      </main>
    </>
  );
}
