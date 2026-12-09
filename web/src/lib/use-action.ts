import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

/** Escrita que, dando certo, invalida tudo o que ela muda. */
export function useAction<Input = void, Output = unknown>(
  run: (input: Input) => Promise<Output>,
  invalidates: QueryKey[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: async () => {
      await Promise.all(invalidates.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    },
  });
}
