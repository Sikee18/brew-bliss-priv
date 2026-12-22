import type { ReactNode } from "react";
import type { PageRoute } from "../types/menu";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import "./MainLayout.css";

interface MainLayoutProps {
  activeRoute: PageRoute;
  tableNumber: string | null;
  onNavigate: (route: PageRoute) => void;
  children: ReactNode;
  cartCount: number;
}

export function MainLayout({
  activeRoute,
  tableNumber,
  onNavigate,
  cartCount,
  children,
}: MainLayoutProps) {
  return (
    <div className="bb-shell">
      <Navbar
        activeRoute={activeRoute}
        tableNumber={tableNumber}
        onNavigate={onNavigate}
        cartCount={cartCount}
      />
      <main className="bb-shell__main">{children}</main>
      <Footer tableNumber={tableNumber} onNavigate={onNavigate} />
    </div>
  );
}
