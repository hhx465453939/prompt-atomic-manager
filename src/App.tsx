import { Layout } from './components/Layout';
import { useFileLoader } from './hooks/useFileLoader';

function App() {
  useFileLoader(); // Sync local markdown files

  return (
    <Layout />
  );
}

export default App;
