import { notFound } from 'next/navigation';
import { PortfolioScreen } from '@/features/portfolio/PortfolioScreen';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if ((await params).id !== 'personal') notFound();
  return <PortfolioScreen />;
}
