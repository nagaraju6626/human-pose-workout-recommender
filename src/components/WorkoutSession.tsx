import React, { useRef, useEffect, useState } from 'react';
import { UserProfile, ExerciseStats } from '../types';
import { poseService, PoseService } from '../services/poseService';
import { Camera, Play, Square, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface WorkoutSessionProps {
  profile: UserProfile;
  onFinish: (stats: ExerciseStats[]) => void;
}

export const WorkoutSession: React.FC<WorkoutSessionProps> = ({ profile, onFinish }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [currentExercise, setCurrentExercise] = useState('Squat');
  const [reps, setReps] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [feedback, setFeedback] = useState('Position yourself in front of the camera');
  const [isCorrect, setIsCorrect] = useState(true);

  // Rep counting state
  const stageRef = useRef<'up' | 'down'>('up');

  useEffect(() => {
    let stream: MediaStream | null = null;
    
    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { 
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          } 
        });
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // Wait for video to be ready
          videoRef.current.onloadedmetadata = () => {
            if (videoRef.current && canvasRef.current) {
              canvasRef.current.width = videoRef.current.videoWidth;
              canvasRef.current.height = videoRef.current.videoHeight;
            }
          };
          
          await poseService.init();
          setIsReady(true);
        }
      } catch (err) {
        console.error("Camera access denied or error:", err);
        setFeedback("Camera access denied. Please enable camera permissions.");
      }
    };
    
    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    let animationId: number;
    const runDetection = async () => {
      if (!isActive || !videoRef.current || !canvasRef.current || videoRef.current.readyState < 2) {
        animationId = requestAnimationFrame(runDetection);
        return;
      }

      const pose = await poseService.estimatePose(videoRef.current);
      const ctx = canvasRef.current.getContext('2d');
      
      if (ctx && pose) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        
        // Draw skeleton with better visibility
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        
        // Draw keypoints
        pose.keypoints.forEach(kp => {
          if (kp.score && kp.score > 0.3) {
            ctx.beginPath();
            ctx.arc(kp.x, kp.y, 6, 0, 2 * Math.PI);
            ctx.fillStyle = isCorrect ? '#10b981' : '#ef4444';
            ctx.fill();
            ctx.strokeStyle = 'white';
            ctx.stroke();
          }
        });

        // Simple Squat Logic
        const leftHip = pose.keypoints.find(k => k.name === 'left_hip');
        const leftKnee = pose.keypoints.find(k => k.name === 'left_knee');
        const leftAnkle = pose.keypoints.find(k => k.name === 'left_ankle');

        if (leftHip && leftKnee && leftAnkle && leftHip.score! > 0.5 && leftKnee.score! > 0.5 && leftAnkle.score! > 0.5) {
          const angle = PoseService.calculateAngle(leftHip, leftKnee, leftAnkle);
          
          if (angle > 160) {
            if (stageRef.current === 'down') {
              setReps(r => r + 1);
              stageRef.current = 'up';
            }
            setFeedback("Go down!");
            setIsCorrect(true);
          } else if (angle < 90) {
            stageRef.current = 'down';
            setFeedback("Good depth! Now stand up.");
            setIsCorrect(true);
          } else if (angle < 120) {
              setIsCorrect(true);
          } else {
              // Check for common mistakes (e.g. knees too far forward - simplified)
              // setIsCorrect(false);
              // setFeedback("Watch your form!");
          }
        }
      }
      animationId = requestAnimationFrame(runDetection);
    };

    if (isActive) runDetection();
    return () => cancelAnimationFrame(animationId);
  }, [isActive, isCorrect]);

  const handleFinish = () => {
    onFinish([{
      exerciseType: currentExercise,
      reps,
      accuracy: 92, // Mocked for now
      duration: 120,
      feedback: ["Good consistency", "Keep your back straight"]
    }]);
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] p-6 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Stats Rail */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-50 mb-1">Current Exercise</p>
            <h2 className="text-2xl font-black uppercase italic">{currentExercise}</h2>
          </div>

          <div className="bg-[#141414] text-white p-6 shadow-[4px_4px_0px_0px_rgba(255,255,255,0.2)]">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">Repetitions</p>
                <span className="text-6xl font-black font-mono">{reps.toString().padStart(2, '0')}</span>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-50">Accuracy</p>
                <span className="text-2xl font-bold font-mono text-emerald-400">{accuracy}%</span>
              </div>
            </div>
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-emerald-400"
                animate={{ width: `${accuracy}%` }}
              />
            </div>
          </div>

          <div className="bg-white border border-[#141414] p-6">
            <div className="flex items-center gap-2 mb-4">
              <Info size={16} />
              <h3 className="text-xs font-bold uppercase">Live Feedback</h3>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={feedback}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className={cn(
                  "p-4 border-l-4 font-medium text-sm",
                  isCorrect ? "bg-emerald-50 border-emerald-500 text-emerald-800" : "bg-red-50 border-red-500 text-red-800"
                )}
              >
                <div className="flex items-start gap-3">
                  {isCorrect ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <p>{feedback}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Main Camera View */}
        <div className="lg:col-span-3 space-y-6">
          <div className="relative aspect-video bg-black border-4 border-[#141414] shadow-[12px_12px_0px_0px_rgba(20,20,20,1)] overflow-hidden group">
            {!isReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white gap-4">
                <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-bold uppercase tracking-widest">Initializing AI Model...</p>
              </div>
            )}
            
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover grayscale brightness-75"
            />
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />

            {/* Overlay UI */}
            <div className="absolute top-6 left-6 flex gap-3">
              <div className="px-3 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                Live Feed
              </div>
              <div className="px-3 py-1 bg-white/20 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest">
                {profile.fitnessLevel} Level
              </div>
            </div>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4">
              {!isActive ? (
                <button
                  onClick={() => setIsActive(true)}
                  disabled={!isReady}
                  className="px-8 py-3 bg-emerald-500 text-white font-bold uppercase tracking-widest flex items-center gap-3 hover:bg-emerald-600 transition-all shadow-lg disabled:opacity-50"
                >
                  <Play size={20} fill="currentColor" />
                  Start Session
                </button>
              ) : (
                <button
                  onClick={handleFinish}
                  className="px-8 py-3 bg-white text-[#141414] font-bold uppercase tracking-widest flex items-center gap-3 hover:bg-gray-100 transition-all shadow-lg"
                >
                  <Square size={20} fill="currentColor" />
                  Finish Workout
                </button>
              )}
            </div>
          </div>

          {/* User Profile Summary */}
          <div className="flex items-center justify-between p-4 bg-white border border-[#141414]">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#141414] text-white flex items-center justify-center rounded-full font-bold">
                {profile.fullName.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-bold">{profile.fullName}</p>
                <p className="text-[10px] uppercase opacity-50">{profile.age} yrs • {profile.height} cm</p>
              </div>
            </div>
            <div className="flex gap-8">
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase opacity-50">Status</p>
                <p className="text-xs font-bold text-emerald-600">Active</p>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase opacity-50">Session ID</p>
                <p className="text-xs font-mono">#BP-1732346</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
