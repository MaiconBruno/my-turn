import { useState, type ReactNode } from 'react';
import { QueryList } from '@/components/shared/QueryList';
import type { PeopleKind } from '../api';
import { useTeamPeople } from '../queries';
import type { Person } from '../types';

interface Props {
  teamId: string;
  kind: PeopleKind;
  label: string;
  empty: string;
  children: (person: Person) => ReactNode;
}

/**
 * Gerentes ou colaboradores de uma equipe, paginados (RNF35). A página fica no estado da tela:
 * é uma lista dentro de um cartão, e há várias ao mesmo tempo.
 */
export function TeamPeople({ teamId, kind, label, empty, children }: Props) {
  const [page, setPage] = useState(1);
  const people = useTeamPeople(teamId, kind, page);
  return (
    <QueryList
      label={label}
      query={people}
      items={people.data?.items}
      empty={empty}
      pagination={{ page, data: people.data, onPageChange: setPage }}
    >
      {children}
    </QueryList>
  );
}
