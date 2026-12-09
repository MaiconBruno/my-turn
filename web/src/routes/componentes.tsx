import { createFileRoute, notFound } from '@tanstack/react-router';
import { ComponentesPage } from '@/features/preview/components/ComponentesPage';

/** Vitrine dos componentes globais. Só existe em `npm run dev`: em produção a rota responde 404. */
export const Route = createFileRoute('/componentes')({
  beforeLoad: () => {
    // O TanStack Router aceita o objeto de "não encontrado" lançado; a regra do ESLint não conhece isso.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!import.meta.env.DEV) throw notFound();
  },
  component: ComponentesPage,
});
