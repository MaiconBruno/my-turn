import { createFileRoute } from '@tanstack/react-router';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';

export const Route = createFileRoute('/_app/trocar-senha')({
  component: ChangePasswordForm,
});
