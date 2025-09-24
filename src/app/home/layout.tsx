import { ReactNode } from 'react';
import SidebarMenu from '@/components/SidebarMenu';

export const metadata = {
  title: 'Mi App',
  description: 'Aplicación web con menú lateral responsivo',
};

export default function HomeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar + Navbar */}
      <SidebarMenu />

      {/* Contenido principal */}
      <main className="flex-1 p-6 overflow-auto auth-bg">
        {children}
      </main>
    </div>
  );
}
