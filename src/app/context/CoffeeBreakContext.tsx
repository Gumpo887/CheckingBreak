import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  adminReset,
  createAttendee,
  deleteAttendee,
  fetchState,
  runCoffeeBreak,
} from '../api';
import type { AppState } from '../types';

interface CoffeeBreakContextValue {
  state: AppState | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addAttendee: (name: string) => Promise<void>;
  removeAttendee: (attendeeId: string) => Promise<void>;
  startBreak: (presentIds: string[]) => Promise<void>;
  resetAllData: (key: string) => Promise<void>;
}

const CoffeeBreakContext = createContext<CoffeeBreakContextValue | null>(null);

export function CoffeeBreakProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    try {
      setError(null);
      const nextState = await fetchState();
      setState(nextState);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'No se ha podido cargar la aplicación.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const addAttendeeAction = async (name: string) => {
    try {
      const nextState = await createAttendee(name);
      setState(nextState);
      setError(null);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : 'No se ha podido crear el asistente.';
      setError(message);
      throw caughtError;
    }
  };

  const removeAttendeeAction = async (attendeeId: string) => {
    try {
      const nextState = await deleteAttendee(attendeeId);
      setState(nextState);
      setError(null);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : 'No se ha podido eliminar el asistente.';
      setError(message);
      throw caughtError;
    }
  };

  const startBreakAction = async (presentIds: string[]) => {
    try {
      const nextState = await runCoffeeBreak(presentIds);
      setState(nextState);
      setError(null);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : 'No se ha podido registrar la pausa.';
      setError(message);
      throw caughtError;
    }
  };

  const resetAllDataAction = async (key: string) => {
    try {
      const response = await adminReset(key);
      setState(response.state);
      setError(null);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : 'No se han podido reiniciar los datos.';
      setError(message);
      throw caughtError;
    }
  };

  const value = {
    state,
    loading,
    error,
    refresh,
    addAttendee: addAttendeeAction,
    removeAttendee: removeAttendeeAction,
    startBreak: startBreakAction,
    resetAllData: resetAllDataAction,
  };

  return (
    <CoffeeBreakContext.Provider value={value}>
      {children}
    </CoffeeBreakContext.Provider>
  );
}

export function useCoffeeBreak() {
  const context = useContext(CoffeeBreakContext);
  if (!context) {
    throw new Error('useCoffeeBreak must be used within CoffeeBreakProvider');
  }
  return context;
}
