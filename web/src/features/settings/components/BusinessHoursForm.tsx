import { useState } from 'react';
import { ImpactConfirm } from '@/components/shared/ImpactConfirm';
import { Section } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertText } from '@/components/shared/ErrorAlert';
import { FieldInput } from '@/components/shared/FieldInput';
import { messageFor } from '@/lib/errors';
import { previewHours, saveHours } from '../api';
import { settingsKeys } from '../queries';
import type { Opening } from '../types';

const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

/** UC12, RF20, RF71: mostra o que fica fora do novo horário antes de salvar. */
export function BusinessHoursForm({ initial }: { initial: Opening[] }) {
  const [days, setDays] = useState(() =>
    WEEKDAYS.map((_, weekday) => {
      const saved = initial.find((day) => day.weekday === weekday);
      return {
        weekday,
        open: saved !== undefined,
        opensAt: saved?.opensAt ?? '08:00',
        closesAt: saved?.closesAt ?? '18:00',
      };
    }),
  );
  const [confirming, setConfirming] = useState<Opening[]>();
  const open = days.filter((day) => day.open);
  const invalid = open.some((day) => day.closesAt <= day.opensAt);

  const change = (weekday: number, patch: Partial<(typeof days)[number]>) => {
    setConfirming(undefined);
    setDays(days.map((day) => (day.weekday === weekday ? { ...day, ...patch } : day)));
  };

  return (
    <Section title="Funcionamento">
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setConfirming(
            open.map(({ weekday, opensAt, closesAt }) => ({ weekday, opensAt, closesAt })),
          );
        }}
      >
        {days.map((day) => {
          const name = WEEKDAYS[day.weekday] ?? '';
          return (
            <div key={day.weekday} className="flex flex-wrap items-center gap-3">
              <label className="flex w-full items-center gap-2 text-sm sm:w-28">
                <Checkbox
                  checked={day.open}
                  onCheckedChange={(checked) => {
                    change(day.weekday, { open: checked === true });
                  }}
                />
                {name}
              </label>
              <FieldInput
                type="time"
                className="w-32"
                aria-label={`Abertura ${name}`}
                disabled={!day.open}
                value={day.opensAt}
                onChange={(event) => {
                  change(day.weekday, { opensAt: event.target.value });
                }}
              />
              <FieldInput
                type="time"
                className="w-32"
                aria-label={`Fechamento ${name}`}
                disabled={!day.open}
                value={day.closesAt}
                onChange={(event) => {
                  change(day.weekday, { closesAt: event.target.value });
                }}
              />
            </div>
          );
        })}
        {invalid && <AlertText>{messageFor('INVALID_BUSINESS_HOURS')}</AlertText>}
        <Button type="submit" className="self-start" disabled={invalid}>
          Salvar horários
        </Button>
      </form>
      {confirming && (
        <ImpactConfirm
          title="Salvar o novo horário?"
          description="Reservas futuras fora dele serão canceladas."
          preview={previewHours(confirming)}
          execute={saveHours(confirming)}
          invalidates={[settingsKeys.all]}
          onClose={() => {
            setConfirming(undefined);
          }}
        />
      )}
    </Section>
  );
}
