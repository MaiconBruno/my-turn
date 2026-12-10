import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { notifySuccess } from './notify';

/** Escrita que, dando certo, invalida tudo o que ela muda e, se pedido, avisa com um toast. */
export function useAction<Input = void, Output = unknown>(
  run: (input: Input) => Promise<Output>,
  invalidates: QueryKey[],
  successMessage?: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async () => {
      await Promise.all(invalidates.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
      if (successMessage) notifySuccess(successMessage);
    },
  });
}

/** Antes de uma ação nova, some o erro antigo. Quem está em andamento não é tocado. */
export function clearErrors(...actions: { isError: boolean; reset: () => void }[]) {
  actions.forEach((action) => {
    if (action.isError) action.reset();
  });
}
