import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { Button } from '@/components/ui/button';
import { usePeople } from '../queries';
import type { Named } from '../types';

interface Props {
  id: string;
  label: string;
  chosen: Named[];
  /** Quantas pessoas cabem; com 1, escolher troca a anterior. */
  max: number;
  onChange: (chosen: Named[]) => void;
  /** Quem não pode ser escolhido aqui (o dono, entre os participantes). */
  exclude?: string;
}

/** RF59, RNF21: a busca mostra só nome e equipe de quem está no alcance. */
export function PeoplePicker({ id, label, chosen, max, onChange, exclude }: Props) {
  const [search, setSearch] = useState('');
  const full = max > 1 && chosen.length >= max;
  const people = usePeople(search.trim(), !full && search.trim().length > 0);
  const options = people.data?.filter(
    (person) => person.id !== exclude && !chosen.some((item) => item.id === person.id),
  );

  return (
    <div className="flex flex-col gap-2">
      <ul aria-label={`${label}: escolhidos`} className="flex flex-wrap gap-2">
        {chosen.map((person) => (
          <li key={person.id} className="flex items-center gap-1 rounded-md border px-2 text-sm">
            {person.name}
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Remover ${person.name}`}
              onClick={() => {
                onChange(chosen.filter((item) => item.id !== person.id));
              }}
            >
              ×
            </Button>
          </li>
        ))}
      </ul>
      {full ? (
        <p className="text-sm text-muted-foreground">Não há mais lugares na sala.</p>
      ) : (
        <Field
          id={id}
          label={label}
          type="search"
          placeholder="Digite um nome"
          autoComplete="off"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          // Enter na busca não envia a reserva.
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.preventDefault();
          }}
        />
      )}
      <ErrorAlert errors={[people.error]} />
      {!full && options?.length === 0 && <p className="text-sm">Ninguém encontrado.</p>}
      {!full && (
        <ul className="flex flex-col gap-1">
          {options?.map((person) => (
            <li key={person.id}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  onChange(max === 1 ? [person] : [...chosen, person]);
                  setSearch('');
                }}
              >
                {`Adicionar ${person.name} (${person.teamName ?? 'sem equipe'})`}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
