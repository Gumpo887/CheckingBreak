import { Coffee, Calendar, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useCoffeeBreak } from '../context/CoffeeBreakContext';

export function Dashboard() {
  const navigate = useNavigate();
  const { state, loading, error } = useCoffeeBreak();

  if (loading || !state) {
    return (
      <div className="p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-6xl rounded-xl border border-border bg-card p-6">
          Cargando resumen...
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: 'Pausas de cafe totales',
      value: String(state.statistics.totalBreaks),
      icon: Coffee,
    },
    {
      label: 'Este mes',
      value: String(state.statistics.thisMonthBreaks),
      icon: Calendar,
    },
    {
      label: 'Participacion',
      value: `${state.statistics.participation}%`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 md:mb-8">
          <h1 className="mb-2 text-3xl sm:text-4xl">CheckingBreak ☕</h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            El sistema compartido de justicia cafetera
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:mb-8 md:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-xs text-muted-foreground sm:text-sm">
                    {stat.label}
                  </p>
                  <p className="text-2xl sm:text-3xl">{stat.value}</p>
                </div>
                <stat.icon className="h-6 w-6 text-primary sm:h-8 sm:w-8" />
              </div>
            </div>
          ))}
        </div>

        <div className="mb-6 rounded-2xl bg-gradient-to-br from-primary to-secondary p-6 text-primary-foreground shadow-lg sm:p-8">
          <div className="text-center">
            <div className="mb-4 inline-flex items-center justify-center gap-2">
              <Coffee className="h-5 w-5 sm:h-6 sm:w-6" />
              <h2 className="text-xl sm:text-2xl">Heroe cafetero mas reciente</h2>
            </div>

            {state.latestBreak ? (
              <>
                <div className="my-6 sm:my-8">
                  <div className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-card text-2xl text-card-foreground shadow-lg sm:h-24 sm:w-24 sm:text-3xl">
                    {state.latestBreak.payer.avatar}
                  </div>
                  <h3 className="mb-2 text-2xl sm:text-3xl">
                    {state.latestBreak.payer.name}
                  </h3>
                  <p className="text-sm text-primary-foreground/90">
                    {state.latestBreak.dateLabel}
                  </p>
                </div>

                <div className="mx-auto max-w-md rounded-xl bg-card/10 p-4 backdrop-blur-sm sm:p-6">
                  <p className="text-base italic sm:text-lg">
                    El ultimo sorteo ya ha hablado.
                  </p>
                </div>
              </>
            ) : (
              <div className="mx-auto max-w-md rounded-xl bg-card/10 p-4 backdrop-blur-sm sm:p-6">
                <p className="text-base italic sm:text-lg">
                  Todavia no se ha registrado ningun cafe. Entra en "Hoy" y ejecuta el
                  primer sorteo.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
          <button
            type="button"
            onClick={() => navigate('/today')}
            className="rounded-lg bg-primary px-6 py-3 text-primary-foreground shadow-md transition-colors hover:bg-primary/90 sm:px-8"
          >
            Registrar pausa de cafe
          </button>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="rounded-lg border border-border bg-card px-6 py-3 text-card-foreground shadow-md transition-colors hover:bg-muted sm:px-8"
          >
            Ver historial
          </button>
        </div>
      </div>
    </div>
  );
}
