import { useState } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './App.css';

function App() {
  const [userData, setUserData] = useState(null);

  const handleLoginSuccess = (user) => {
    setUserData(user);
  };

  const handleLogout = () => {
    setUserData(null);
  };

  if (!userData) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return <Dashboard userData={userData} onLogout={handleLogout} />;
}

export default App;