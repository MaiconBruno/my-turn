import { Loading } from '@/components/shared/Loading';
import { ErrorAlert } from '@/components/shared/ErrorAlert';
import { Page, Section } from '@/components/shared/Page';
import { useSettings } from '../queries';
import { BusinessHoursForm } from './BusinessHoursForm';
import { CategoryRulesForm } from './CategoryRulesForm';

export function SettingsPage() {
  const settings = useSettings();
  // Os formulários copiam os dados ao montar: só montam com o que acabou de vir do servidor.
  const data = settings.isFetchedAfterMount ? settings.data : undefined;

  return (
    <Page title="Configurações">
      <ErrorAlert errors={[settings.error]} />
      {!data && !settings.error && (
        <Section title="Funcionamento e limites">
          <Loading />
        </Section>
      )}
      {data && (
        <>
          <BusinessHoursForm initial={data.businessHours} />
          <CategoryRulesForm initial={data.categoryRules} />
        </>
      )}
    </Page>
  );
}
