import { useStore } from './store/useStore';
import Landing from './components/Landing';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Withdraw from './components/Withdraw';
import Terms from './components/Terms';

export default function App() {
  const { view } = useStore();

  switch (view) {
    case 'landing':
      return <Landing />;
    case 'auth':
      return <Auth />;
    case 'dashboard':
      return <Dashboard />;
    case 'withdraw':
      return <Withdraw />;
    case 'terms':
      return <Terms />;
    default:
      return <Landing />;
  }
}
