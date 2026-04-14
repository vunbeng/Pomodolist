import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { TimerPage } from './components/TimerPage';
import { TasksPage } from './components/TasksPage';
import { CalendarPage } from './components/CalendarPage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: TimerPage },
      { path: 'tasks', Component: TasksPage },
      { path: 'calendar', Component: CalendarPage },
    ],
  },
]);
