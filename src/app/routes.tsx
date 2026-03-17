import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Today } from './components/Today';
import { Result } from './components/Result';
import { History } from './components/History';
import { Statistics } from './components/Statistics';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'today', Component: Today },
      { path: 'result', Component: Result },
      { path: 'history', Component: History },
      { path: 'statistics', Component: Statistics },
    ],
  },
]);
