import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { AppShell } from '@/components/shared/AppShell';
import { Agenda } from '@/components/shared/agenda/Agenda';
import { AgendaCalendar } from '@/components/shared/agenda/AgendaCalendar';
import { SpaceMap } from '@/components/shared/agenda/SpaceMap';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { NotificationItem } from '@/features/notifications/components/NotificationItem';
import type { Notification } from '@/features/notifications/types';
import { BentoCard } from '@/components/shared/bento/BentoCard';
import { BentoGrid } from '@/components/shared/bento/BentoGrid';
import type { AgendaEntry, AgendaViewMode, Opening } from '@/components/shared/agenda/types';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { FieldInput } from '@/components/shared/FieldInput';
import { ImpactConfirm, type ImpactItem } from '@/components/shared/ImpactConfirm';
import { InfoTip } from '@/components/shared/InfoTip';
import { Page, Section } from '@/components/shared/Page';
import { QueryList } from '@/components/shared/QueryList';
import { SelectField } from '@/components/shared/SelectField';
import { Textarea } from '@/components/shared/Textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { addDays, toInstant, today } from '@/lib/date';
import { notifySuccess } from '@/lib/notify';

/**
 * Vitrine dos componentes de uso global (components/ui e components/shared), com dados de exemplo.
 * Só é servida em desenvolvimento (ver routes/componentes.tsx). Não chama a API.
 */
export function ComponentesPage() {
  return (
    <Page title="Componentes de uso global">
      <Section title="Grade bento (BentoGrid e BentoCard)">
        <BentoGrid>
          <BentoCard title="Pequeno">
            <p className="text-3xl font-semibold">12</p>
            <p className="text-sm text-muted-foreground">reservas hoje</p>
          </BentoCard>
          <BentoCard
            title="Largo"
            span="wide"
            action={
              <Button variant="link" size="sm">
                Ver todas
              </Button>
            }
          >
            <p className="text-sm">Cartão de duas colunas, para listas curtas.</p>
          </BentoCard>
          <BentoCard title="Alto" span="tall">
            <p className="text-sm">Cartão de duas linhas, para listas maiores.</p>
          </BentoCard>
          <BentoCard title="Destaque" span="lg">
            <p className="text-sm">Cartão de destaque: duas colunas e duas linhas.</p>
          </BentoCard>
        </BentoGrid>
      </Section>

      <Section title="Botões">
        <div className="flex flex-wrap items-center gap-2">
          <Button>Padrão</Button>
          <Button variant="secondary">Secundário</Button>
          <Button variant="outline">Contorno</Button>
          <Button variant="ghost">Fantasma</Button>
          <Button variant="link">Link</Button>
          <Button variant="destructive">Destrutivo</Button>
          <Button size="sm">Pequeno</Button>
          <Button size="lg">Grande</Button>
          <Button disabled>Desabilitado</Button>
        </div>
      </Section>

      <Section title="Campos de formulário">
        <Field id="preview-email" label="E-mail" type="email" placeholder="voce@exemplo.com" />
        <Field
          id="preview-senha"
          label="Senha"
          type="password"
          error="A senha precisa ter no mínimo 8 caracteres."
          hint={<InfoTip label="Ajuda sobre a senha">Use letras e números.</InfoTip>}
        />
        <SelectField
          id="preview-equipe"
          label="Equipe"
          options={[
            { value: '', label: 'Escolha uma equipe' },
            { value: 'a', label: 'Equipe Administrativa' },
            { value: 'b', label: 'Equipe Comercial' },
          ]}
        />
        <SelectField
          id="preview-papel"
          label="Papel"
          error="Escolha um papel."
          options={[{ value: 'colaborador', label: 'Colaborador' }]}
        />
        <Textarea id="preview-descricao" label="Descrição" placeholder="Campo de várias linhas" />
        <div className="flex flex-col gap-2">
          <Label htmlFor="preview-bruto">Campo sem rótulo próprio (FieldInput)</Label>
          <FieldInput id="preview-bruto" placeholder="Campo sem wrapper" />
        </div>
      </Section>

      <Section title="Aviso de sucesso (toast)">
        <Button
          variant="outline"
          onClick={() => {
            notifySuccess('Ação concluída.');
          }}
        >
          Mostrar aviso
        </Button>
      </Section>

      <Section title="Mensagem de erro">
        <ErrorAlert errors={[null]} />
        <ErrorAlert errors={[new Error('falha de exemplo')]} />
      </Section>

      <Section title="Ajuda (InfoTip)">
        <div className="flex items-center gap-2 text-sm">
          <span>Período da reserva</span>
          <InfoTip label="Ajuda sobre o período">
            O horário final não pode passar do fechamento da sala.
          </InfoTip>
        </div>
      </Section>

      <Section title="Lista com os quatro estados (QueryList)">
        <QueryStates />
      </Section>

      <Section title="Confirmação de impacto (ImpactConfirm)">
        <ImpactDemo />
      </Section>

      <Section title="Agenda (ADR 0011)">
        <AgendaDemo />
      </Section>

      <Section title="Mapa do espaço (SpaceMap)">
        <div className="grid gap-6 lg:grid-cols-2">
          <SpaceMap
            label="Cabine"
            layout="single"
            seats={[
              {
                id: '1',
                name: 'Cabine',
                state: 'occupied',
                details: ['09:00–10:00 · Lia'],
                people: ['Lia'],
              },
            ]}
          />
          <SpaceMap
            label="Mesa compartilhada"
            layout="shared_table"
            seats={[
              {
                id: '1',
                name: 'Lugar A1',
                label: 'A1',
                state: 'occupied',
                details: ['09:00–10:00 · Lia'],
                people: ['Lia'],
              },
              {
                id: '2',
                name: 'Lugar A2',
                label: 'A2',
                state: 'mine',
                details: ['14:00–15:00'],
                people: ['Caio Souza'],
              },
              {
                id: '3',
                name: 'Lugar A3',
                label: 'A3',
                state: 'free',
                details: ['Livre o dia todo'],
              },
              {
                id: '4',
                name: 'Lugar A4',
                label: 'A4',
                state: 'free',
                details: ['Livre o dia todo'],
              },
            ]}
          />
          <SpaceMap
            label="Sala de reunião"
            layout="meeting"
            seats={[1, 2, 3, 4, 5, 6].map((place) => ({
              id: String(place),
              name: `Lugar ${String(place)}`,
              state: place <= 3 ? 'occupied' : 'free',
              details: place <= 3 ? ['10:00–11:00'] : ['Livre o dia todo'],
              people: place === 1 ? ['Lia Souza'] : place <= 3 ? [null] : undefined,
            }))}
            footer={<Button className="self-center">Abrir reserva</Button>}
          />
        </div>
      </Section>
      <Section title="Selo de estado (StatusBadge)">
        <div className="flex flex-wrap items-center gap-2">
          {['pending', 'confirmed', 'refused', 'cancelled', 'outro'].map((status) => (
            <StatusBadge key={status} status={status} />
          ))}
        </div>
      </Section>

      <Section title="Seletor de data (AgendaCalendar)">
        <CalendarDemo />
      </Section>

      <Section title="Linha do tempo de avisos">
        <TimelineDemo />
      </Section>

      <Section title="Moldura da área logada (AppShell)">
        <div className="overflow-hidden rounded-md border">
          <AppShell
            role="admin"
            onLogout={() => undefined}
            actions={<span className="text-sm text-muted-foreground">Sininho</span>}
          >
            <p className="p-4 text-sm">Conteúdo da tela</p>
          </AppShell>
        </div>
      </Section>
    </Page>
  );
}

interface SampleItem {
  id: string;
  nome: string;
}

const SAMPLE_ITEMS: SampleItem[] = [
  { id: '1', nome: 'Sala de reuniões A' },
  { id: '2', nome: 'Carro compartilhado 1' },
];

/** Cada consulta reproduz um dos quatro estados: carregando, erro, vazia e com dados. */
const SAMPLE_PAGES: SampleItem[] = Array.from({ length: 12 }, (_, index) => ({
  id: `p${String(index)}`,
  nome: `Item ${String(index + 1)}`,
}));

function QueryStates() {
  const [page, setPage] = useState(1);
  const carregando = useQuery<SampleItem[]>({
    queryKey: ['preview', 'carregando'],
    queryFn: () => new Promise<SampleItem[]>(() => undefined),
    retry: false,
  });
  const erro = useQuery<SampleItem[]>({
    queryKey: ['preview', 'erro'],
    queryFn: () => Promise.reject(new Error('falha de exemplo')),
    retry: false,
  });
  const vazia = useQuery<SampleItem[]>({
    queryKey: ['preview', 'vazia'],
    queryFn: () => Promise.resolve([]),
    retry: false,
  });
  const comDados = useQuery<SampleItem[]>({
    queryKey: ['preview', 'dados'],
    queryFn: () => Promise.resolve(SAMPLE_ITEMS),
    retry: false,
  });

  const render = (item: SampleItem) => <span>{item.nome}</span>;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Carregando</p>
        <QueryList
          label="Itens carregando"
          query={carregando}
          items={carregando.data}
          empty="Nada por aqui."
        >
          {render}
        </QueryList>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Erro</p>
        <QueryList label="Itens com erro" query={erro} items={erro.data} empty="Nada por aqui.">
          {render}
        </QueryList>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Vazia</p>
        <QueryList label="Itens vazios" query={vazia} items={vazia.data} empty="Nada por aqui.">
          {render}
        </QueryList>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Com dados</p>
        <QueryList
          label="Itens com dados"
          query={comDados}
          items={comDados.data}
          empty="Nada por aqui."
        >
          {render}
        </QueryList>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm text-muted-foreground">Paginada (10 por página, RNF35)</p>
        <QueryList
          label="Itens paginados"
          query={comDados}
          // Na tela de verdade, a página vem pronta da API.
          items={SAMPLE_PAGES.slice((page - 1) * 10, page * 10)}
          empty="Nada por aqui."
          pagination={{
            page,
            data: { total: SAMPLE_PAGES.length, pageSize: 10 },
            onPageChange: setPage,
          }}
        >
          {render}
        </QueryList>
      </div>
    </div>
  );
}

const IMPACT: ImpactItem[] = [
  {
    reservationId: 'r1',
    resourceName: 'Sala de reuniões A',
    ownerName: 'Ana Souza',
    startAt: toInstant(addDays(today(), 1), '09:00'),
    endAt: toInstant(addDays(today(), 1), '11:00'),
    effect: 'cancel',
  },
  {
    reservationId: 'r2',
    resourceName: 'Carro compartilhado 1',
    ownerName: 'Bruno Lima',
    startAt: toInstant(addDays(today(), 2), '14:00'),
    endAt: toInstant(addDays(today(), 2), '16:00'),
    effect: 'leave',
  },
];

function ImpactDemo() {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <Button
        variant="outline"
        onClick={() => {
          setOpen(true);
        }}
      >
        Abrir confirmação de exemplo
      </Button>
    );
  }
  return (
    <ImpactConfirm
      title="Desativar recurso"
      description="As reservas futuras abaixo serão afetadas."
      preview={() => Promise.resolve(IMPACT)}
      execute={() => Promise.resolve(undefined)}
      invalidates={[]}
      onClose={() => {
        setOpen(false);
      }}
    />
  );
}

const BUSINESS_HOURS: Opening[] = [1, 2, 3, 4, 5].map((weekday) => ({
  weekday,
  opensAt: '08:00',
  closesAt: '18:00',
}));

const dia = (offset: number) => addDays(today(), offset);

const ENTRIES: AgendaEntry[] = [
  {
    startAt: toInstant(dia(0), '09:00'),
    endAt: toInstant(dia(0), '11:00'),
    quantity: null,
    reservation: { id: 'r1', status: 'confirmada', ownerName: 'Ana Souza', participating: true },
  },
  {
    startAt: toInstant(dia(1), '14:00'),
    endAt: toInstant(dia(1), '16:00'),
    quantity: null,
    reservation: null,
  },
];

function AgendaDemo() {
  const [agenda, setAgenda] = useState<{ view: AgendaViewMode; date: string }>({
    view: 'week',
    date: today(),
  });
  return (
    <Agenda
      view={agenda.view}
      date={agenda.date}
      entries={ENTRIES}
      businessHours={BUSINESS_HOURS}
      onChange={(view, date) => {
        setAgenda({ view, date });
      }}
      renderEntry={(entry) =>
        entry.reservation ? entry.reservation.ownerName : <span>Ocupado</span>
      }
    />
  );
}

function CalendarDemo() {
  const [date, setDate] = useState(today());
  return <AgendaCalendar date={date} onSelect={setDate} />;
}

const NOTICES: Notification[] = [
  {
    id: 'n1',
    type: 'reservation_approved',
    message: 'Sua reserva da Sala de reuniões A foi aprovada.',
    payload: null,
    readAt: null,
    createdAt: toInstant(today(), '09:30'),
  },
  {
    id: 'n2',
    type: 'reservation_refused',
    message: 'Sua reserva do Carro compartilhado 1 foi recusada.',
    payload: null,
    readAt: toInstant(today(), '08:10'),
    createdAt: toInstant(today(), '08:00'),
  },
];

/** Mesma anatomia da tela de notificações: um cartão por dia e um ponto por aviso. */
function TimelineDemo() {
  return (
    <BentoCard title="Hoje">
      <ul className="flex flex-col">
        {NOTICES.map((notice) => (
          <li key={notice.id} className="relative border-l-2 border-border pb-4 pl-5 last:pb-0">
            <span
              aria-hidden="true"
              className={
                notice.readAt
                  ? 'absolute top-1.5 -left-[7px] size-3 rounded-full bg-border'
                  : 'absolute top-1.5 -left-[7px] size-3 rounded-full bg-primary'
              }
            />
            <NotificationItem notification={notice} onRead={() => undefined} />
          </li>
        ))}
      </ul>
    </BentoCard>
  );
}
