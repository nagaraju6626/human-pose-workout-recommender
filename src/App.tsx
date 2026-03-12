import { useState } from 'react';
import { Onboarding } from './components/Onboarding';
import { WorkoutSession } from './components/WorkoutSession';
import { Summary } from './components/Summary';
import { AppState, UserProfile, ExerciseStats, WorkoutSession as WorkoutSessionType } from './types';
import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const [state, setState] = useState<AppState>('ONBOARDING');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentSession, setCurrentSession] = useState<WorkoutSessionType | null>(null);

  const handleOnboardingComplete = (userProfile: UserProfile) => {
    setProfile(userProfile);
    setState('READY');
  };

  const startWorkout = () => {
    setState('WORKOUT');
  };

  const finishWorkout = (stats: ExerciseStats[]) => {
    if (!profile) return;
    
    const session: WorkoutSessionType = {
      id: Math.random().toString(36).substr(2, 9),
      startTime: Date.now(),
      endTime: Date.now(),
      stats,
      userProfile: profile
    };
    
    setCurrentSession(session);
    setState('SUMMARY');
  };

  const restart = () => {
    setState('READY');
    setCurrentSession(null);
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0]">
      <AnimatePresence mode="wait">
        {state === 'ONBOARDING' && (
          <motion.div
            key="onboarding"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Onboarding onComplete={handleOnboardingComplete} />
          </motion.div>
        )}

        {state === 'READY' && profile && (
          <motion.div
            key="ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center p-6"
          >
            <div className="max-w-2xl w-full bg-white border border-[#141414] shadow-[12px_12px_0px_0px_rgba(20,20,20,1)] p-12 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.4em] opacity-50 mb-4 text-emerald-600">System Ready</p>
              <h1 className="text-6xl font-black uppercase italic mb-6 leading-none">Welcome Back, {profile.fullName.split(' ')[0]}</h1>
              <p className="text-lg text-gray-600 mb-12 max-w-md mx-auto">
                Your AI assistant is ready to monitor your form. Position your camera and let's get started.
              </p>
              <button
                onClick={startWorkout}
                className="bg-[#141414] text-white px-12 py-5 font-bold uppercase tracking-widest hover:bg-emerald-600 transition-colors shadow-xl"
              >
                Enter Workout Zone
              </button>
            </div>
          </motion.div>
        )}

        {state === 'WORKOUT' && profile && (
          <motion.div
            key="workout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <WorkoutSession profile={profile} onFinish={finishWorkout} />
          </motion.div>
        )}

        {state === 'SUMMARY' && currentSession && (
          <motion.div
            key="summary"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <Summary session={currentSession} onRestart={restart} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
