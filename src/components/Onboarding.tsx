import React, { useState } from 'react';
import { UserProfile, FitnessLevel } from '../types';
import { User, Activity, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [profile, setProfile] = useState<UserProfile>({
    fullName: '',
    age: 25,
    height: 175,
    fitnessLevel: 'Beginner'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile.fullName) onComplete(profile);
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-6 font-sans">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] p-8"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-[#141414] text-white">
            <Activity size={24} />
          </div>
          <h1 className="text-2xl font-bold uppercase tracking-tighter">Profile Setup</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase mb-2 opacity-50">Full Name</label>
            <input
              type="text"
              required
              className="w-full border-b-2 border-[#141414] py-2 focus:outline-none focus:border-emerald-500 transition-colors"
              value={profile.fullName}
              onChange={e => setProfile({ ...profile, fullName: e.target.value })}
              placeholder="Enter your name"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-2 opacity-50">Age</label>
              <input
                type="number"
                className="w-full border-b-2 border-[#141414] py-2 focus:outline-none"
                value={profile.age}
                onChange={e => setProfile({ ...profile, age: parseInt(e.target.value) })}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-2 opacity-50">Height (cm)</label>
              <input
                type="number"
                className="w-full border-b-2 border-[#141414] py-2 focus:outline-none"
                value={profile.height}
                onChange={e => setProfile({ ...profile, height: parseInt(e.target.value) })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-4 opacity-50">Fitness Level</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Beginner', 'Intermediate', 'Advanced'] as FitnessLevel[]).map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setProfile({ ...profile, fitnessLevel: level })}
                  className={cn(
                    "py-2 text-xs font-bold border border-[#141414] transition-all",
                    profile.fitnessLevel === level 
                      ? "bg-[#141414] text-white" 
                      : "hover:bg-gray-100"
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#141414] text-white py-4 font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors group"
          >
            Start Training
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};

import { cn } from '../lib/utils';
