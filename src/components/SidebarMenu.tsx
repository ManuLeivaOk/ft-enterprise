'use client';

import { useState } from 'react';
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';
import Link from 'next/link';

interface MenuItem {
  label: string;
  icon: string;
  href: string;
}

const menuItems: MenuItem[] = [
  { label: 'Home', icon: 'pi pi-home', href: '/home' },
  { label: 'Stock', icon: 'pi pi-box', href: '/home/stock-panel' },
  { label: 'Auditorías', icon: 'pi pi-check-square', href: '/auditorias' },
  { label: 'RRHH', icon: 'pi pi-users', href: '/rrhh' },
  { label: 'Ventas', icon: 'pi pi-shopping-cart', href: '/ventas' },
];

export default function SidebarMenu() {
  const [visible, setVisible] = useState(false);

  return (
    <>
      {/* Botón Hamburger para mobile */}
      <div className="block md:hidden p-2">
        <Button
          icon="pi pi-bars"
          className="p-button-rounded p-button-text"
          onClick={() => setVisible(true)}
        />
      </div>

      {/* Sidebar modal para mobile */}
      <Sidebar
        visible={visible}
        onHide={() => setVisible(false)}
        modal
        showCloseIcon
      >
        <nav className="flex flex-column justify-content-start align-items-start">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setVisible(false)}
              className="flex align-items-center gap-2 py-2 px-3 mb-1 border-round w-full text-700"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <i className={`pi ${item.icon} text-600`} />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </Sidebar>

      {/* Sidebar fijo para desktop */}
      <aside className="hidden md:flex flex-column surface-card shadow-3 min-h-screen" style={{ width: '10rem' }}>
        <div className="p-3 text-900 font-bold" style={{ fontSize: '1.25rem' }}>Enterprise</div>
        <nav className="flex flex-column justify-content-start align-items-start mt-2">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex align-items-center gap-2 py-2 px-3 mb-1 border-round w-full text-700"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <i className={`pi ${item.icon} text-600`} />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
