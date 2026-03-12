import React, { useEffect, useState } from 'react';
import { WorkoutSession as WorkoutSessionType } from '../types';
import { generateWorkoutSummary } from '../services/geminiService';
import { Trophy, ArrowRight, RotateCcw, CheckCircle, Lightbulb } from 'lucide-react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';

interface SummaryProps {
  session: WorkoutSessionType;
  onRestart: () => void;
}

export const Summary: React.FC<SummaryProps> = ({ session, onRestart }) => {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10b981', '#141414', '#ffffff']
    });

    const getReport = async () => {
      try {
        const data = await generateWorkoutSummary(session);
        if (data) {
          setReport(data);
        } else {
          throw new Error("Failed to get report data");
        }
      } catch (err) {
        console.error("Summary component error:", err);
      } finally {
        setLoading(false);
      }
    };
    getReport();
  }, [session]);

  return (
    <div className="min-h-screen bg-[#E4E3E0] p-6 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-50 mb-2">Session Complete</p>
            <h1 className="text-5xl font-black uppercase italic leading-none">Workout Summary</h1>
          </div>
          <Trophy size={64} className="text-[#141414] opacity-10" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {session.stats.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white border border-[#141414] p-6 shadow-[6px_6px_0px_0px_rgba(20,20,20,1)]"
            >
              <p className="text-[10px] font-bold uppercase opacity-50 mb-4">{stat.exerciseType}</p>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-4xl font-black">{stat.reps}</span>
                <span className="text-xs font-bold uppercase opacity-50">Reps</span>
              </div>
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="opacity-50">Accuracy</span>
                <span className="text-emerald-600">{stat.accuracy}%</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* AI Insights */}
          <div className="space-y-6">
            <div className="bg-[#141414] text-white p-8">
              <div className="flex items-center gap-3 mb-6">
                <Lightbulb className="text-emerald-400" />
                <h3 className="text-sm font-bold uppercase tracking-widest">AI Performance Insights</h3>
              </div>
              
              {loading ? (
                <div className="space-y-4 animate-pulse">
                  <div className="h-4 bg-white/10 w-3/4" />
                  <div className="h-4 bg-white/10 w-1/2" />
                  <div className="h-20 bg-white/10 w-full" />
                </div>
              ) : (
                <div className="space-y-6">
                  <p className="text-lg font-medium leading-relaxed italic opacity-90">
                    "{report?.summary || "Analyzing your performance..."}"
                  </p>
                  <div className="space-y-3">
                    {report?.tips?.length > 0 ? (
                      report.tips.map((tip: string, i: number) => (
                        <div key={i} className="flex items-start gap-3 text-sm">
                          <CheckCircle size={16} className="text-emerald-400 mt-1 shrink-0" />
                          <p>{tip}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm opacity-60">No specific posture tips available for this session.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recommendations */}
          <div className="space-y-6">
            <h3 className="text-xs font-bold uppercase tracking-widest opacity-50">Next Session Recommendations</h3>
            <div className="space-y-4">
              {loading ? (
                [1, 2, 3].map(i => <div key={i} className="h-24 bg-white border border-[#141414] animate-pulse" />)
              ) : (
                report?.recommendations?.length > 0 ? (
                  report.recommendations.map((rec: any, i: number) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 + i * 0.1 }}
                      className="bg-white border border-[#141414] p-5 flex items-center justify-between group hover:bg-[#141414] hover:text-white transition-all cursor-pointer"
                    >
                      <div>
                        <h4 className="font-bold uppercase">{rec.name}</h4>
                        <p className="text-xs opacity-60 group-hover:opacity-80">{rec.reason}</p>
                      </div>
                      <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </motion.div>
                  ))
                ) : (
                  <div className="p-6 border border-dashed border-[#141414] opacity-50 text-center text-xs uppercase font-bold">
                    No recommendations available
                  </div>
                )
              )}
            </div>

            <button
              onClick={onRestart}
              className="w-full py-4 border-2 border-[#141414] font-bold uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-[#141414] hover:text-white transition-all"
            >
              <RotateCcw size={18} />
              New Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
