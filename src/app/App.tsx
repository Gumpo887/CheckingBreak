import { RouterProvider } from 'react-router';
import { router } from './routes';
import { CoffeeBreakProvider } from './context/CoffeeBreakContext';

export default function App() {
  return (
    <CoffeeBreakProvider>
      <RouterProvider router={router} />
    </CoffeeBreakProvider>
  );
}
