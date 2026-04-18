import React, { useState } from 'react';
import { motion } from 'motion/react';
import { User, Lock, ArrowRight } from 'lucide-react';

interface LoginProps {
  onLogin: (username: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegister) {
      alert("Registration successful. Please login.");
      setIsRegister(false);
    } else {
      if (username === 'admin' && password === '123456') {
        onLogin(username);
      } else {
        alert("Invalid credentials. Try admin / 123456");
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0A0A0F] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[400px] bg-[#13131A] p-10 rounded-2xl border border-white/5 shadow-2xl"
      >
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-[#00D1B2] tracking-tighter glow-accent">
            OCEAN EYE
          </h1>
          <p className="text-[#888] text-sm mt-2">智能水下增强与识别系统</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-[#555] mb-2 font-medium">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444]" />
              <input 
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full bg-[#1A1A22] border-none rounded-lg py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#00D1B2] transition outline-none"
                placeholder="Enter username"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-[#555] mb-2 font-medium">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444]" />
              <input 
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#1A1A22] border-none rounded-lg py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-[#00D1B2] transition outline-none"
                placeholder="Enter password"
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-[#00D1B2] text-[#0A0A0F] font-bold py-3 rounded-lg hover:bg-[#00BFA5] transition flex items-center justify-center gap-2 group"
          >
            {isRegister ? 'REGISTER' : 'LOGIN'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>
        </form>

        <p className="text-center text-[#555] text-xs mt-8">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="text-[#00D1B2] hover:underline"
          >
            {isRegister ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </motion.div>
    </div>
  );
};
