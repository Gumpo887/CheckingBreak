import { NavLink, Outlet } from 'react-router';
import { Coffee, Home, History, BarChart3, Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Resumen', icon: Home },
    { path: '/today', label: 'Hoy', icon: Coffee },
    { path: '/history', label: 'Historial', icon: History },
    { path: '/statistics', label: 'Estadisticas', icon: BarChart3 },
  ];

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <div className="flex h-screen">
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-sidebar border-b border-sidebar-border z-50 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl text-primary">CheckingBreak ☕</h1>
          </div>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 hover:bg-sidebar-accent rounded-lg transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={closeMenu}
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-sidebar border-r border-sidebar-border flex flex-col shadow-sm
          transform transition-transform duration-300 ease-in-out
          ${isMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="p-6 border-b border-sidebar-border">
          <h1 className="text-2xl text-primary">CheckingBreak ☕</h1>
          <p className="text-sm text-muted-foreground mt-1">
            El sistema oficial de justicia cafetera
          </p>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-4 py-3 bg-muted/50 rounded-lg">
            <Coffee className="w-5 h-5 text-primary" />
            <div className="text-sm">
              <p className="text-foreground">Impulsado por</p>
              <p className="text-xs text-muted-foreground">CheckingPlan</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto pt-16 lg:pt-0">
        <Outlet />
      </main>
    </div>
  );
}
