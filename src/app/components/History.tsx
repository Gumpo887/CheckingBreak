import { Calendar, Coffee, Trophy } from 'lucide-react';
import { useCoffeeBreak } from '../context/CoffeeBreakContext';

export function History() {
  const { state, loading, error } = useCoffeeBreak();

  if (loading || !state) {
    return (
      <div className="p-4 sm:p-6 md:p-8">
        <div className="mx-auto max-w-6xl rounded-xl border border-border bg-card p-6">
          Cargando historial...
        </div>
      </div>
    );
  }

  const topContributors = state.statistics.contributionData.slice(0, 5);

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 md:mb-8">
          <h1 className="mb-2 text-3xl sm:text-4xl">Historial</h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Registro real de pausas de cafe y personas que han pagado.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3">
          <div className="order-2 lg:order-1 lg:col-span-2">
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <div className="border-b border-border p-4 sm:p-6">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <h3 className="text-lg sm:text-xl">Historial de pausas</h3>
                </div>
              </div>

              {state.history.length === 0 ? (
                <div className="p-6 text-sm text-muted-foreground sm:p-8 sm:text-base">
                  Todavia no hay pausas registradas.
                </div>
              ) : (
                <>
                  <div className="divide-y divide-border md:hidden">
                    {state.history.map((record) => (
                      <div key={record.id} className="p-4 transition-colors hover:bg-muted/30">
                        <div className="mb-2 flex items-center gap-2">
                          <Coffee className="h-4 w-4 text-primary" />
                          <span className="text-sm">{record.dateLabel}</span>
                        </div>
                        <div className="mb-2">
                          <p className="mb-1 text-xs text-muted-foreground">Asistentes:</p>
                          <div className="flex flex-wrap gap-1">
                            {record.attendees.map((attendee) => (
                              <span
                                key={`${record.id}-${attendee.id}`}
                                className="inline-block rounded bg-muted px-2 py-1 text-xs"
                              >
                                {attendee.name}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="mb-1 text-xs text-muted-foreground">Pago:</p>
                          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                            <Coffee className="h-3 w-3" />
                            {record.payer.name}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="hidden overflow-x-auto md:block">
                    <table className="w-full">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="px-6 py-3 text-left text-sm text-muted-foreground">
                            Fecha
                          </th>
                          <th className="px-6 py-3 text-left text-sm text-muted-foreground">
                            Asistentes
                          </th>
                          <th className="px-6 py-3 text-left text-sm text-muted-foreground">
                            Pago
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {state.history.map((record) => (
                          <tr key={record.id} className="transition-colors hover:bg-muted/30">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                <Coffee className="h-4 w-4 text-primary" />
                                <span className="text-sm">{record.dateLabel}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-1">
                                {record.attendees.map((attendee) => (
                                  <span
                                    key={`${record.id}-${attendee.id}`}
                                    className="inline-block rounded bg-muted px-2 py-1 text-xs"
                                  >
                                    {attendee.name}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary">
                                <Coffee className="h-3 w-3" />
                                {record.payer.name}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-1">
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:sticky lg:top-8">
              <div className="border-b border-border bg-gradient-to-r from-primary to-secondary p-4 text-primary-foreground sm:p-6">
                <div className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  <h3 className="text-lg sm:text-xl">Ranking cafetero</h3>
                </div>
              </div>

              <div className="p-4 sm:p-6">
                {topContributors.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    El ranking aparecera cuando se registre el primer cafe.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {topContributors.map((contributor, index) => (
                      <div
                        key={contributor.id}
                        className="flex items-center gap-3 sm:gap-4"
                      >
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs sm:h-8 sm:w-8 sm:text-sm ${
                            index === 0
                              ? 'ring-amber-400 bg-amber-100 text-amber-700 ring-2'
                              : index === 1
                              ? 'ring-gray-400 bg-gray-100 text-gray-700 ring-2'
                              : index === 2
                              ? 'ring-orange-400 bg-orange-100 text-orange-700 ring-2'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          #{index + 1}
                        </div>
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-xs sm:h-10 sm:w-10 sm:text-sm ${
                            index < 3
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {contributor.avatar}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{contributor.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {contributor.value} veces
                          </p>
                        </div>
                        {index < 3 && (
                          <Trophy
                            className={`h-4 w-4 shrink-0 sm:h-5 sm:w-5 ${
                              index === 0
                                ? 'text-amber-500'
                                : index === 1
                                ? 'text-gray-400'
                                : 'text-orange-500'
                            }`}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
