import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';
import { FormError } from '@/components/ui/form-error';
import { useCreatePlan } from './api';

/** Se muestra cuando el perfil todavía no tiene su plan cargado. */
export function CreatePlanCard() {
  const createPlan = useCreatePlan();
  return (
    <Card caption="Plan en preparación" title="Tu plan personalizado aún no está cargado" highlight>
      <Muted>
        Cuando esté listo aparecerá aquí con tu rutina, tu menú y tu lista de compras. Mientras tanto
        puedes usar el plan base de 12 semanas (pesas, caminata y HIIT) y registrar tus entrenos.
      </Muted>
      <FormError message={createPlan.error?.message} />
      <BigButton
        testID="create-plan"
        label="Usar el plan base mientras tanto"
        variant="secondary"
        loading={createPlan.isPending}
        onPress={() => createPlan.mutate()}
      />
    </Card>
  );
}
