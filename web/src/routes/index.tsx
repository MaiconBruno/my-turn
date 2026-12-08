import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Home,
});

/** Página inicial provisória: as telas de verdade chegam a partir da fase 3. */
function Home() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-2 p-6">
      <h1 className="text-3xl font-semibold">Falqon</h1>
      <p className="text-muted-foreground">
        Reserva de salas, estações de trabalho, veículos e equipamentos.
      </p>
    </main>
  );
}
