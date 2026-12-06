'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  ChartNoAxesCombined,
  ChartPie,
  House,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from 'lucide-react';
import { navigation } from '@project/config/navigation';
import { appConfig } from '@project/config/app';
import { instruments } from '@project/config/instruments';
import { HeaderPulse } from './HeaderPulse';
import { VietnamCatalogSearch } from '@/components/market/VietnamCatalogSearch';
const icons = {
  market: House,
  charts: ChartNoAxesCombined,
  portfolio: ChartPie,
  watchlist: Star,
  screener: SlidersHorizontal,
  workspace: Users,
  settings: Settings,
  docs: BookOpen,
};
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname(),
    router = useRouter();
  const [menu, setMenu] = useState(false),
    [query, setQuery] = useState('');
  const searchDialog = useRef<HTMLDialogElement>(null),
    drawer = useRef<HTMLDialogElement>(null),
    menuButton = useRef<HTMLButtonElement>(null),
    searchButton = useRef<HTMLButtonElement>(null);
  const current = navigation.find((item) =>
    path.startsWith(item.href.split('/').slice(0, 2).join('/')),
  );
  const chartWorkspace = current?.id === 'charts';
  const marketWorkspace = current?.id === 'market';
  const portfolioWorkspace = current?.id === 'portfolio';
  const viewportWorkspace = chartWorkspace || marketWorkspace || portfolioWorkspace;
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const host = main.current;
    if (!viewportWorkspace || !host) return;
    // The flex shell allocates actual header space; measure the remaining content box.
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.height > 0)
        host.style.setProperty('--workspace-height', `${entry.contentRect.height}px`);
    });
    observer.observe(host);
    return () => {
      observer.disconnect();
      host.style.removeProperty('--workspace-height');
    };
  }, [viewportWorkspace]);
  const closeMenu = () => {
    drawer.current?.close();
    setMenu(false);
    menuButton.current?.focus();
  };
  useEffect(() => {
    drawer.current?.close();
    setMenu(false);
  }, [path]);
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement) &&
        !document.querySelector('dialog[open]')
      ) {
        event.preventDefault();
        searchDialog.current?.showModal();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);
  const sidebar = (mobile = false) => (
    <>
      <Link
        className="brand"
        href={appConfig.homePath}
        aria-label={`${appConfig.name} · Danh mục của tôi`}
        onClick={() => mobile && closeMenu()}
      >
        <Activity aria-hidden />
        <span>
          {appConfig.name}
          <small>INVESTMENT WORKSPACE</small>
        </span>
      </Link>
      <Link className="workspace-switch" href="/portfolios/personal">
        <span className="avatar">C</span>
        <span>
          <strong>Không gian cá nhân</strong>
          <small>Dữ liệu trên thiết bị này</small>
        </span>
      </Link>
      <p className="nav-label">KHÔNG GIAN ĐẦU TƯ</p>
      <nav aria-label="Điều hướng chính">
        {navigation
          .filter((n) => n.id !== 'settings')
          .map((item) => {
            const Icon = icons[item.id];
            return (
              <Link
                key={item.id}
                className={`nav-item ${current?.id === item.id ? 'active' : ''}`}
                href={item.href}
                aria-current={current?.id === item.id ? 'page' : undefined}
                aria-label={item.label}
                title={item.label}
                onClick={() => mobile && closeMenu()}
              >
                <Icon size={19} aria-hidden />
                <span>{item.label}</span>
                {item.id === 'workspace' && <small>SẮP CÓ</small>}
              </Link>
            );
          })}
      </nav>
      <div className="sidebar-bottom">
        <div className="pilot-card">
          <span className="eyebrow">THEO DÕI THEO CÁCH CỦA BẠN</span>
          <strong>
            Lưu mã yêu thích.
            <br />
            Xem lại bất cứ lúc nào.
          </strong>
          <Link className="text-button" href="/watchlists/personal">
            Mở danh sách theo dõi
          </Link>
        </div>
        <Link className="settings-link" href="/settings">
          <Settings size={18} aria-hidden />
          Cài đặt
        </Link>
        <p className="sidebar-version">
          SÓNG <span>Cá nhân</span>
        </p>
      </div>
    </>
  );
  return (
    <>
      <a className="skip-link" href="#main">
        Đến nội dung chính
      </a>
      <aside className={`sidebar desktop-sidebar ${chartWorkspace ? 'chart-rail' : ''}`}>
        {sidebar()}
        {chartWorkspace && (
          <Link
            className="icon-button rail-settings"
            href="/settings"
            aria-label="Cài đặt"
            title="Cài đặt"
          >
            <Settings size={20} />
          </Link>
        )}
      </aside>
      <dialog
        className="mobile-drawer"
        ref={drawer}
        onCancel={() => setMenu(false)}
        onClick={(e) => {
          if (e.target === drawer.current) closeMenu();
        }}
      >
        <button
          className="icon-button drawer-close"
          aria-label="Đóng điều hướng"
          onClick={closeMenu}
        >
          <X size={18} />
        </button>
        {sidebar(true)}
      </dialog>
      <div
        className={`app-shell ${viewportWorkspace ? 'viewport-shell' : ''} ${chartWorkspace ? 'chart-shell' : ''} ${marketWorkspace ? 'market-shell' : ''} ${portfolioWorkspace ? 'portfolio-shell' : ''}`}
      >
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              ref={menuButton}
              aria-label="Mở điều hướng"
              aria-expanded={menu}
              onClick={() => {
                drawer.current?.showModal();
                setMenu(true);
              }}
            >
              <Menu size={20} />
            </button>
            <span className="breadcrumb">
              Không gian đầu tư <span>/</span>
              <strong>{current?.label || 'SÓNG'}</strong>
            </span>
          </div>
          <HeaderPulse />
          <div className="topbar-right">
            <button
              ref={searchButton}
              className="search-trigger"
              aria-label="Tìm mã tài sản"
              onClick={() => searchDialog.current?.showModal()}
            >
              <Search size={17} />
              <span>Tìm mã tài sản</span>
              <kbd>/</kbd>
            </button>
            <span className="preview-tag">{chartWorkspace ? 'BIỂU ĐỒ' : 'CÁ NHÂN'}</span>
            <Link
              className="avatar user-avatar"
              href="/portfolios/personal"
              aria-label="Danh mục cá nhân"
            >
              CN
            </Link>
          </div>
        </header>
        <main id="main" ref={main} tabIndex={-1}>
          {children}
        </main>
        {!viewportWorkspace && (
          <footer className="app-footer">
            <span>SÓNG · Góc nhìn rõ hơn cho mỗi quyết định.</span>
            <span>Danh mục cá nhân lưu trên thiết bị</span>
          </footer>
        )}
      </div>
      <dialog
        className="search-dialog"
        ref={searchDialog}
        onClose={() => {
          setQuery('');
          searchButton.current?.focus();
        }}
      >
        <div className="dialog-title">
          <h2>Tìm tài sản</h2>
          <button
            className="icon-button"
            aria-label="Đóng tìm kiếm"
            onClick={() => searchDialog.current?.close()}
          >
            <X size={18} />
          </button>
        </div>
        <label className="search-box">
          <span className="sr-only">Mã hoặc tên tài sản</span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="FPT, BTCUSDT, Bitcoin…"
          />
        </label>
        <div className="search-results">
          <h3>Các tài sản đã hỗ trợ</h3>
          {instruments
            .filter((i) =>
              `${i.symbol} ${i.name}`
                .toLocaleLowerCase('vi')
                .includes(query.toLocaleLowerCase('vi')),
            )
            .map((i) => (
              <button
                key={i.id}
                className="search-result"
                onClick={() => {
                  searchDialog.current?.close();
                  router.push(`/charts?symbol=${encodeURIComponent(i.id)}`);
                }}
              >
                <span>
                  <strong>{i.symbol}</strong> <small>{i.name}</small>
                </span>
                <small>
                  {i.market === 'stocks-vn'
                    ? 'Việt Nam'
                    : i.kind === 'forex'
                      ? 'Forex'
                      : i.currency}
                </small>
              </button>
            ))}
          <VietnamCatalogSearch query={query} onNavigate={() => searchDialog.current?.close()} />
        </div>
        <p className="dialog-note">
          Chọn mã để mở biểu đồ. Bấm sao để lưu vào danh sách yêu thích.
        </p>
      </dialog>
    </>
  );
}
