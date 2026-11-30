import { router, type Href } from 'expo-router';
import { BigButton } from '@/components/ui/big-button';
import { Card, Muted } from '@/components/ui/card';

/** Se muestra cuando el perfil todavía no tiene plan: lleva a "Completa tu perfil". */
export function CreatePlanCard() {
  return (
    <Card caption="Primer paso" title="Completa tu perfil para crear tu plan" highlight>
      <Muted>
        Con tu edad, peso, estatura y objetivo armamos tu rutina en casa (Torso/Pierna, 12 semanas), tus
        calorías y macros, tu menú de 7 días y tu lista de compras. Toma 2 minutos.
      </Muted>
      <BigButton testID="start-onboarding" label="Completar mi perfil" onPress={() => router.push('/onboarding' as Href)} />
    </Card>
  );
}
