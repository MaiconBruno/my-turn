import { useState } from 'react';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Field } from '@/components/shared/Field';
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
    <Section title="Antecedência e limites">
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(rules);
        }}
      >
        {rules.map((rule) => (
          <div key={rule.category} className="grid gap-3 sm:grid-cols-2">
            <Field
              id={`antecedencia-${rule.category}`}
              label={`${CATEGORY_LABELS[rule.category]}: dias de antecedência`}
              type="number"
              min={1}
              value={rule.maxAdvanceDays || ''}
              onChange={(event) => {
                change(rule.category, { maxAdvanceDays: Number(event.target.value) });
              }}
            />
            <Field
              id={`limite-${rule.category}`}
              label={`${CATEGORY_LABELS[rule.category]}: reservas ativas por pessoa`}
              type="number"
              min={1}
              value={rule.maxActiveReservations || ''}
              onChange={(event) => {
                change(rule.category, { maxActiveReservations: Number(event.target.value) });
              }}
            />
          </div>
        ))}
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
