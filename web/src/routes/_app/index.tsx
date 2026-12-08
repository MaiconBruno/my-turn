import { createFileRoute } from '@tanstack/react-router';
import { Home } from '@/features/auth/components/Home';

export const Route = createFileRoute('/_app/')({
  component: Home,
});
