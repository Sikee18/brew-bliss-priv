import type { ReactNode } from 'react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import type { DiningTable, PageRoute } from '../types/models';
import './MainLayout.css';

interface MainLayoutProps {
  activeRoute: PageRoute;
  tableToken: string | null;
  activeTable: DiningTable | null;
  onNavigate: (route: PageRoute) => void;
  children: ReactNode;
  cartCount: number;
}

export function MainLayout({
  activeRoute,
  tableToken,
  activeTable,
  onNavigate,
  cartCount,
  children,
}: MainLayoutProps) {
  return (
    <div className="bb-shell">
      <Navbar
        activeRoute={activeRoute}
        tableToken={tableToken}
        activeTable={activeTable}
        onNavigate={onNavigate}
        cartCount={cartCount}
      />
      <main className="bb-shell__main">{children}</main>
      <Footer
        tableToken={tableToken}
        activeTable={activeTable}
        onNavigate={onNavigate}
      />
    </div>
  );
}
