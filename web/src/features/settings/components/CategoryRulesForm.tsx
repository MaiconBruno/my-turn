import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
import { InfoTip } from '@/components/shared/InfoTip';
import { Section } from '@/components/shared/Page';
import { Button } from '@/components/ui/button';
import { CATEGORY_LABELS } from '@/features/resources/schemas';
import { useAction } from '@/lib/use-action';
import { saveRules } from '../api';
import { settingsKeys } from '../queries';
import type { CategoryRule } from '../types';

/** Valem só para reservas novas (RF71). */
export function CategoryRulesForm({ initial }: { initial: CategoryRule[] }) {
  const [rules, setRules] = useState(initial);
  const save = useAction(saveRules, [settingsKeys.all]);
  const valid = rules.every((rule) => rule.maxAdvanceDays >= 1 && rule.maxActiveReservations >= 1);

  const change = (category: CategoryRule['category'], patch: Partial<CategoryRule>) => {
    save.reset();
    setRules(rules.map((rule) => (rule.category === category ? { ...rule, ...patch } : rule)));
  };

  return (
    <Section title="Regras de reserva por tipo de recurso">
      <p className="text-sm text-muted-foreground">Mudanças aqui valem só para reservas novas.</p>
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(rules);
        }}
      >
        {rules.map((rule) => {
          const category = CATEGORY_LABELS[rule.category];
          return (
            <fieldset key={rule.category} className="grid gap-3 sm:grid-cols-2">
              <legend className="mb-2 text-sm font-semibold">{category}</legend>
              <Field
                id={`antecedencia-${rule.category}`}
                label="Antecedência máxima (dias)"
                aria-label={`${category}: antecedência máxima (dias)`}
                hint={
                  <InfoTip label={`Sobre a antecedência máxima de ${category}`}>
                    Até quantos dias à frente dá para reservar. Com 30, a data mais distante é daqui
                    a 30 dias.
                  </InfoTip>
                }
                type="number"
                min={1}
                value={rule.maxAdvanceDays || ''}
                onChange={(event) => {
                  change(rule.category, { maxAdvanceDays: Number(event.target.value) });
                }}
              />
              <Field
                id={`limite-${rule.category}`}
                label="Reservas ativas por pessoa (máximo)"
                aria-label={`${category}: reservas ativas por pessoa (máximo)`}
                hint={
                  <InfoTip label={`Sobre o limite de reservas de ${category}`}>
                    Quantas reservas futuras ou em andamento cada pessoa pode ter ao mesmo tempo
                    neste tipo. O administrador não tem limite.
                  </InfoTip>
                }
                type="number"
                min={1}
                value={rule.maxActiveReservations || ''}
                onChange={(event) => {
                  change(rule.category, { maxActiveReservations: Number(event.target.value) });
                }}
              />
            </fieldset>
          );
        })}
        <Button type="submit" className="self-start" disabled={!valid || save.isPending}>
          Salvar limites
        </Button>
      </form>
      <ErrorAlert errors={[save.error]} />
      {save.isSuccess && (
        <p role="status" className="text-sm">
          Limites salvos.
        </p>
      )}
    </Section>
  );
}
