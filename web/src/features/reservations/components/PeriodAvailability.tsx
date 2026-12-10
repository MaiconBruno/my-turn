import { freeUnits } from '@/components/shared/agenda/occupation';
import type { Resource } from '@/features/resources/types';
import { useAgenda } from '../queries';

interface Props {
  resource: Resource;
  /** Primeiro e último dia do período (`AAAA-MM-DD`); por horário, o mesmo dia. */
  from: string;
  to: string;
  /** Instantes do período escolhido. */
  startAt: string;
  endAt: string;
}

/**
 * RF88, RF89: o que está livre do equipamento ou do veículo no período escolhido. Só informa: quem
 * decide é a API. Se a leitura falhar (ou o período for longo demais para a agenda), não mostra
 * nada, e a reserva segue.
 */
export function PeriodAvailability({ resource, from, to, startAt, endAt }: Props) {
  const agenda = useAgenda(resource.id, from, to);
  // Enquanto o período novo não chega, o número do anterior não vale.
  if (!agenda.data || agenda.isPlaceholderData) return null;

  const start = Date.parse(startAt);
  const end = Date.parse(endAt);
  const taken = agenda.data.entries.filter(
    (entry) => Date.parse(entry.startAt) < end && Date.parse(entry.endAt) > start,
  );
  const equipment = resource.category === 'equipment';
  const total = equipment ? (resource.quantity ?? 0) : 1;
  const free = freeUnits(taken, total);

  let text: string;
  if (!equipment) {
    text = free ? 'Veículo livre no período escolhido.' : 'Veículo já reservado nesse período.';
  } else if (free) {
    text = `${String(free)} de ${String(total)} unidades livres no período escolhido.`;
  } else {
    text = 'Nenhuma unidade livre nesse período.';
  }
  return (
    <p aria-live="polite" className="text-center text-sm text-muted-foreground">
      {text}
    </p>
  );
}
