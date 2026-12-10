import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export interface Pagination {
  page: number;
  /** A resposta paginada da API; ausente enquanto carrega. */
  data: { total: number; pageSize: number } | undefined;
  onPageChange: (page: number) => void;
}

/** RNF35: controles de página. Some quando há uma página só. */
export function Pager({
  label,
  page,
  data,
  onPageChange,
  stale = false,
}: Pagination & {
  label: string;
  /** Os dados na tela ainda são os da consulta anterior. */
  stale?: boolean;
}) {
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : undefined;

  // O último item da página pode ter saído (aprovado, removido): volta para a última que existe.
  useEffect(() => {
    if (!stale && pages !== undefined && page > pages) onPageChange(pages);
  }, [stale, page, pages, onPageChange]);

  if (pages === undefined || pages === 1) return null;
  return (
    <nav aria-label={`Paginação de ${label}`} className="flex flex-wrap items-center gap-3 text-sm">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => {
          onPageChange(page - 1);
        }}
      >
        Anterior
      </Button>
      <span>
        Página {page} de {pages}
      </span>
      <Button
        variant="outline"
        size="sm"
        disabled={page >= pages}
        onClick={() => {
          onPageChange(page + 1);
        }}
      >
        Próxima
      </Button>
    </nav>
  );
}
