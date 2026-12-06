import { notFound } from 'next/navigation';
import { ComponentLab } from '@/features/dev/ComponentLab';
import { featureConfig } from '@project/config/features';
export default function Page() {
  if (process.env.NODE_ENV === 'production' || !featureConfig.componentLabInDevelopment) notFound();
  return <ComponentLab />;
}
