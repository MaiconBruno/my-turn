import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page } from '@/components/shared/Page';
import { useSettings } from '../queries';
import { BusinessHoursForm } from './BusinessHoursForm';
import { CategoryRulesForm } from './CategoryRulesForm';

export function SettingsPage() {
  const settings = useSettings();

  return (
    <Page title="Configurações">
      <ErrorAlert errors={[settings.error]} />
      {!settings.data && !settings.error && <p className="text-muted-foreground">Carregando…</p>}
      {settings.data && (
        <>
          <BusinessHoursForm initial={settings.data.businessHours} />
          <CategoryRulesForm initial={settings.data.categoryRules} />
        </>
      )}
    </Page>
  );
}
