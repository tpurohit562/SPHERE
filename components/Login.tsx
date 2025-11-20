import React, { useState } from 'react';
import { User } from '../types';
import { GraduationCap } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneNumber.trim()) {
      setError('Please fill in all fields');
      return;
    }
    // Simple validation for phone number (just checking digits)
    if (!/^\d{10}$/.test(phoneNumber.replace(/\D/g, ''))) {
        setError('Please enter a valid 10-digit phone number');
        return;
    }

    onLogin({
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      score: 0,
      badges: ['Novice Explorer'],
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md transform transition-all hover:scale-[1.01]">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4 text-indigo-600">
            <GraduationCap size={40} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">PlaySphere</h1>
          <p className="text-slate-500 mt-2 font-medium">Curiosity-Based Learning Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-1">Full Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 bg-white text-black placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors font-medium"
              placeholder="John Doe"
            />
          </div>
          
          <div>
            <label htmlFor="phone" className="block text-sm font-bold text-slate-700 mb-1">Phone Number</label>
            <input
              id="phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border-2 border-slate-300 bg-white text-black placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors font-medium"
              placeholder="9876543210"
            />
          </div>

          {error && <p className="text-red-600 text-sm text-center font-semibold">{error}</p>}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform active:scale-95 shadow-lg"
          >
            Start Learning Journey
          </button>
        </form>
      </div>
    </div>
  );
};