import React, { useState } from 'react';
import { Login } from './components/Login';
import { Splash } from './components/Splash';
import { Dashboard } from './components/Dashboard';

type AppState = 'LOGIN' | 'SPLASH' | 'DASHBOARD';

export default function App() {
  const [state, setState] = useState<AppState>('LOGIN');
  const [user, setUser] = useState<string | null>(null);

  const handleLogin = (username: string) => {
    setUser(username);
    setState('SPLASH');
  };

  const handleSplashComplete = () => {
    setState('DASHBOARD');
  };

  return (
    <div className="min-h-screen">
      {state === 'LOGIN' && <Login onLogin={handleLogin} />}
      {state === 'SPLASH' && <Splash onComplete={handleSplashComplete} />}
      {state === 'DASHBOARD' && <Dashboard />}
    </div>
  );
}
