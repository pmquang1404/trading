import { notFound } from 'next/navigation';
import { WatchlistScreen } from '@/features/watchlist/WatchlistScreen';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  if ((await params).id !== 'personal') notFound();
  return <WatchlistScreen />;
}
