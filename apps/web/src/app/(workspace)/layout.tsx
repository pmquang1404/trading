import { Suspense } from 'react';
import { AppShell } from '@/components/shell/AppShell';
import { WatchlistProvider } from '@/lib/hooks/useWatchlist';
import { MarketProvider } from '@/components/providers/MarketProvider';
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="initial-state">Đang mở không gian đầu tư…</p>}>
      <MarketProvider>
        <WatchlistProvider>
          <AppShell>{children}</AppShell>
        </WatchlistProvider>
      </MarketProvider>
    </Suspense>
  );
}
