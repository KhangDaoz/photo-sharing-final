import { BrowserRouter as Router } from 'react-router-dom';
import './App.css';
import AppLayout from './components/AppLayout';

const App = () => {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
};

export default App;