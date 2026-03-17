import { NavLink, Outlet, useNavigate } from 'react-router';
import { Coffee, Home, History, BarChart3, Menu, RotateCcw, X } from 'lucide-react';
import { useState } from 'react';
import { useCoffeeBreak } from '../context/CoffeeBreakContext';

export function Layout() {
  const navigate = useNavigate();
  const { resetAllData } = useCoffeeBreak();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [resetKey, setResetKey] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const navItems = [
    { path: '/', label: 'Resumen', icon: Home },
    { path: '/today', label: 'Hoy', icon: Coffee },
    { path: '/history', label: 'Historial', icon: History },
    { path: '/statistics', label: 'Estadisticas', icon: BarChart3 },
  ];

  const closeMenu = () => setIsMenuOpen(false);
  const closeResetModal = () => {
    setIsResetOpen(false);
    setResetKey('');
    setResetError(null);
    setIsResetting(false);
  };

  const handleReset = async () => {
    if (!resetKey.trim()) {
      setResetError('Introduce la clave de reseteo.');
      return;
    }

    setIsResetting(true);
    setResetError(null);

    try {
      await resetAllData(resetKey.trim());
      closeResetModal();
      closeMenu();
      navigate('/');
    } catch (error) {
      setResetError(
        error instanceof Error ? error.message : 'No se han podido reiniciar los datos.'
      );
      setIsResetting(false);
    }
  };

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
          <button
            type="button"
            onClick={() => {
              closeMenu();
              setIsResetOpen(true);
            }}
            className="mb-3 flex w-full items-center gap-3 rounded-lg border border-destructive/30 px-4 py-3 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Resetear datos</span>
          </button>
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

      {isResetOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="mb-4">
              <h2 className="mb-2 text-xl">Resetear aplicacion</h2>
              <p className="text-sm text-muted-foreground">
                Esta accion borra asistentes, historial y estadisticas. Introduce la clave de
                administracion para continuar.
              </p>
            </div>

            <label htmlFor="admin-reset-key" className="mb-2 block text-sm">
              Clave de reset
            </label>
            <input
              id="admin-reset-key"
              type="password"
              value={resetKey}
              onChange={(event) => setResetKey(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && void handleReset()}
              className="w-full rounded-lg border border-border bg-input-background px-4 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
            />

            {resetError && (
              <p className="mt-3 text-sm text-destructive">{resetError}</p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={closeResetModal}
                className="flex-1 rounded-lg border border-border bg-card px-4 py-2 transition-colors hover:bg-muted"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void handleReset()}
                disabled={isResetting}
                className="flex-1 rounded-lg bg-destructive px-4 py-2 text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isResetting ? 'Reseteando...' : 'Resetear'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
