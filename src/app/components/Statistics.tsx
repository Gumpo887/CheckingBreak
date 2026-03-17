import { Calendar, Coffee, TrendingUp, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useCoffeeBreak } from '../context/CoffeeBreakContext';

export function Statistics() {
  const { state, loading, error } = useCoffeeBreak();

  if (loading || !state) {
    return (
      <div className="p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-6xl rounded-xl border border-border bg-card p-6">
          Cargando estadisticas...
        </div>
      </div>
    );
  }

  const colors = ['#6F4E37', '#C67C4E', '#8B6F47', '#A0826D', '#B8956A'];
  const stats = [
    {
      label: 'Pausas totales',
      value: String(state.statistics.totalBreaks),
      icon: Coffee,
      color: 'text-primary',
    },
    {
      label: 'Miembros activos',
      value: String(state.statistics.activeMembers),
      icon: Users,
      color: 'text-secondary',
    },
    {
      label: 'Este mes',
      value: String(state.statistics.thisMonthBreaks),
      icon: Calendar,
      color: 'text-primary',
    },
    {
      label: 'Participacion',
      value: `${state.statistics.participation}%`,
      icon: TrendingUp,
      color: 'text-secondary',
    },
  ];

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 md:mb-8">
          <h1 className="mb-2 text-3xl sm:text-4xl">Estadisticas del cafe</h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Analisis real de participacion y pagos del equipo.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 md:mb-8 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6"
            >
              <div className="mb-2 flex items-start justify-between sm:mb-3">
                <stat.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${stat.color}`} />
              </div>
              <p className="mb-1 text-2xl sm:text-3xl">{stat.value}</p>
              <p className="text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:gap-6 md:mb-8 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <h3 className="mb-4 text-lg sm:mb-6 sm:text-xl">Pausas de cafe por mes</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={state.statistics.monthlyData}>
                <CartesianGrid stroke="#e0d4c4" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#6F4E37" style={{ fontSize: '12px' }} />
                <YAxis stroke="#6F4E37" style={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #6F4E37',
                    borderRadius: '8px',
                    fontSize: '14px',
                  }}
                />
                <Bar dataKey="breaks" fill="#6F4E37" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <h3 className="mb-4 text-lg sm:mb-6 sm:text-xl">Distribucion de contribuciones</h3>
            {state.statistics.contributionData.some((item) => item.value > 0) ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={state.statistics.contributionData.filter((item) => item.value > 0)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${String(name).split(' ')[0]} ${(Number(percent) * 100).toFixed(0)}%`
                    }
                    outerRadius={70}
                    dataKey="value"
                    style={{ fontSize: '11px' }}
                  >
                    {state.statistics.contributionData
                      .filter((item) => item.value > 0)
                      .map((entry, index) => (
                        <Cell
                          key={`pie-cell-${entry.id}`}
                          fill={colors[index % colors.length]}
                        />
                      ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #6F4E37',
                      borderRadius: '8px',
                      fontSize: '14px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[250px] items-center justify-center text-sm text-muted-foreground">
                Aun no hay suficientes datos para el grafico.
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
          <div className="rounded-xl bg-gradient-to-br from-primary to-secondary p-4 text-primary-foreground shadow-lg sm:p-6">
            <Coffee className="mb-3 h-6 w-6 sm:mb-4 sm:h-8 sm:w-8" />
            <h3 className="mb-2 text-lg sm:text-xl">La persona mas generosa</h3>
            <p className="mb-2 text-2xl sm:text-3xl">
              {state.statistics.topContributor?.name || 'Sin datos'}
            </p>
            <p className="text-xs text-primary-foreground/90 sm:text-sm">
              {state.statistics.topContributor
                ? `Ha pagado el cafe ${state.statistics.topContributor.value} veces`
                : 'Todavia no hay pausas registradas'}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 shadow-sm sm:p-6">
            <TrendingUp className="mb-3 h-6 w-6 text-secondary sm:mb-4 sm:h-8 sm:w-8" />
            <h3 className="mb-2 text-lg sm:text-xl">Nivel de participacion</h3>
            <p className="mb-2 text-2xl sm:text-3xl">{state.statistics.participation}%</p>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Porcentaje medio del equipo que participa en cada pausa registrada.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
