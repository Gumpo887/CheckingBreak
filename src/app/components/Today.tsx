import { useEffect, useState } from 'react';
import { Coffee, Plus, X, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useCoffeeBreak } from '../context/CoffeeBreakContext';

export function Today() {
  const navigate = useNavigate();
  const { state, loading, error, addAttendee, removeAttendee, startBreak } = useCoffeeBreak();
  const [newName, setNewName] = useState('');
  const [presenceById, setPresenceById] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!state) {
      return;
    }

    setPresenceById((previous) =>
      Object.fromEntries(
        state.attendees.map((attendee) => [attendee.id, previous[attendee.id] ?? true])
      )
    );
  }, [state]);

  if (loading || !state) {
    return (
      <div className="p-4 sm:p-6 md:p-8">
        <div className="max-w-4xl mx-auto rounded-xl border border-border bg-card p-6">
          Cargando asistentes...
        </div>
      </div>
    );
  }

  const presentIds = state.attendees
    .filter((attendee) => presenceById[attendee.id])
    .map((attendee) => attendee.id);
  const presentCount = presentIds.length;

  const handleAddAttendee = async () => {
    const trimmedName = newName.trim();
    if (!trimmedName) {
      return;
    }

    setSubmitting(true);
    try {
      await addAttendee(trimmedName);
      setNewName('');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunBreak = async () => {
    if (presentIds.length === 0) {
      return;
    }

    setSubmitting(true);
    try {
      await startBreak(presentIds);
      navigate('/result');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 md:mb-8">
          <h1 className="mb-2 text-3xl sm:text-4xl">Quien esta hoy</h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            Marca quien ha venido y ejecuta el sorteo compartido del cafe.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <div className="mb-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:mb-6 sm:p-6">
          <label htmlFor="new-attendee" className="mb-3 block text-sm">
            Anadir companero
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="new-attendee"
              type="text"
              value={newName}
              onChange={(event) => setNewName(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && void handleAddAttendee()}
              placeholder="Escribe un nombre"
              className="flex-1 rounded-lg border border-border bg-input-background px-4 py-2 focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button
              type="button"
              onClick={() => void handleAddAttendee()}
              disabled={submitting}
              className="flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2 text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Anadir
            </button>
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:mb-6 sm:p-6">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-0">
            <h3 className="text-lg sm:text-xl">Asistentes compartidos</h3>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <UserCheck className="h-4 w-4" />
              <span>{presentCount} presentes</span>
            </div>
          </div>

          {state.attendees.length === 0 ? (
            <div className="py-8 text-center sm:py-12">
              <Coffee className="mx-auto mb-4 h-10 w-10 text-muted-foreground sm:h-12 sm:w-12" />
              <p className="text-sm text-muted-foreground sm:text-base">
                No hay companeros cargados todavia.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {state.attendees.map((attendee) => {
                const isPresent = Boolean(presenceById[attendee.id]);

                return (
                  <div
                    key={attendee.id}
                    className={`flex items-center gap-3 rounded-lg border p-3 transition-all sm:gap-4 sm:p-4 ${
                      isPresent
                        ? 'border-border bg-muted/30'
                        : 'border-border bg-card opacity-60'
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-base sm:h-12 sm:w-12 sm:text-lg ${
                        isPresent
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {attendee.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{attendee.name}</p>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        {isPresent ? 'Presente' : 'Ausente'}
                      </p>
                    </div>
                    <label
                      className="flex cursor-pointer items-center gap-2"
                      htmlFor={`attendee-present-${attendee.id}`}
                    >
                      <span className="sr-only">
                        Marcar a {attendee.name} como {isPresent ? 'ausente' : 'presente'}
                      </span>
                      <input
                        id={`attendee-present-${attendee.id}`}
                        type="checkbox"
                        checked={isPresent}
                        onChange={() =>
                          setPresenceById((previous) => ({
                            ...previous,
                            [attendee.id]: !previous[attendee.id],
                          }))
                        }
                        className="h-5 w-5 cursor-pointer rounded border-border accent-primary"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => void removeAttendee(attendee.id)}
                      aria-label={`Eliminar a ${attendee.name}`}
                      className="p-2 text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => void handleRunBreak()}
            disabled={presentCount === 0 || submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-secondary px-6 py-3 text-base text-primary-foreground shadow-md transition-all disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:gap-3 sm:px-8 sm:py-4 sm:text-lg"
          >
            <Coffee className="h-5 w-5 sm:h-6 sm:w-6" />
            Ejecutar el algoritmo del cafe
          </button>
        </div>
      </div>
    </div>
  );
}
