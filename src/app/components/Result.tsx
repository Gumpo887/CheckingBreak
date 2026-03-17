import { ArrowLeft, Coffee, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useCoffeeBreak } from '../context/CoffeeBreakContext';

const funnyMessages = [
  'El consejo del cafe ya ha decidido.',
  'El algoritmo ha encontrado a la persona elegida.',
  'Hoy el equilibrio del equipo pasa por esta persona.',
  'La justicia cafetera sigue su curso.',
];

export function Result() {
  const navigate = useNavigate();
  const { state, loading } = useCoffeeBreak();
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
  }, []);

  if (loading || !state) {
    return (
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="w-full max-w-2xl rounded-xl border border-border bg-card p-6">
          Cargando resultado...
        </div>
      </div>
    );
  }

  if (!state.latestBreak) {
    return (
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 md:p-8">
        <div className="w-full max-w-2xl rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
          <h1 className="mb-3 text-2xl sm:text-3xl">No hay resultado todavia</h1>
          <p className="mb-6 text-muted-foreground">
            Registra una pausa desde la pantalla de hoy para ver quien paga el cafe.
          </p>
          <button
            type="button"
            onClick={() => navigate('/today')}
            className="rounded-lg bg-primary px-6 py-3 text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Ir a hoy
          </button>
        </div>
      </div>
    );
  }

  const chosenPerson = state.latestBreak.payer;
  const message =
    funnyMessages[state.history.length % funnyMessages.length] ||
    funnyMessages[0];

  return (
    <div className="flex min-h-full items-center justify-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-2xl">
        <button
          type="button"
          onClick={() => navigate('/today')}
          className="mb-6 flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground sm:mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a la seleccion
        </button>

        <div
          className={`rounded-2xl bg-gradient-to-br from-primary to-secondary p-6 text-primary-foreground shadow-2xl transition-all duration-700 sm:p-8 md:p-12 ${
            animate ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
        >
          <div className="text-center">
            <div className="mb-6 inline-flex items-center justify-center gap-2 sm:mb-8 sm:gap-3">
              <Sparkles className="h-6 w-6 animate-pulse sm:h-8 sm:w-8" />
              <h1 className="text-2xl sm:text-3xl md:text-4xl">Heroe cafetero del dia</h1>
              <Sparkles className="h-6 w-6 animate-pulse sm:h-8 sm:w-8" />
            </div>

            <div className="my-8 sm:my-12">
              <div
                className={`mb-4 inline-flex h-24 w-24 items-center justify-center rounded-full bg-card text-3xl text-card-foreground shadow-2xl transition-all duration-500 sm:mb-6 sm:h-28 sm:w-28 sm:text-4xl md:h-32 md:w-32 md:text-5xl ${
                  animate ? 'scale-100 rotate-0' : 'scale-0 rotate-180'
                }`}
              >
                {chosenPerson.avatar}
              </div>
              <h2 className="mb-3 text-3xl sm:mb-4 sm:text-4xl md:text-5xl">
                {chosenPerson.name}
              </h2>
              <div className="mb-6 flex items-center justify-center gap-2 text-primary-foreground/90 sm:mb-8">
                <Coffee className="h-4 w-4 sm:h-5 sm:w-5" />
                <p className="text-base sm:text-lg">{state.latestBreak.dateLabel}</p>
              </div>
            </div>

            <div className="mx-auto max-w-lg rounded-2xl bg-card/15 p-4 backdrop-blur-sm sm:p-6 md:p-8">
              <p className="text-lg italic leading-relaxed sm:text-xl md:text-2xl">
                "{message}"
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:mt-8 sm:flex-row sm:gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="rounded-lg border border-border bg-card px-6 py-3 text-card-foreground shadow-md transition-colors hover:bg-muted sm:px-8"
          >
            Volver al resumen
          </button>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="rounded-lg bg-primary px-6 py-3 text-primary-foreground shadow-md transition-colors hover:bg-primary/90 sm:px-8"
          >
            Ver historial
          </button>
        </div>
      </div>
    </div>
  );
}
