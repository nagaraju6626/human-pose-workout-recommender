export type FitnessLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface UserProfile {
  fullName: string;
  age: number;
  height: number;
  fitnessLevel: FitnessLevel;
}

export interface ExerciseStats {
  exerciseType: string;
  reps: number;
  accuracy: number;
  duration: number;
  feedback: string[];
}

export interface WorkoutSession {
  id: string;
  startTime: number;
  endTime?: number;
  stats: ExerciseStats[];
  userProfile: UserProfile;
}

export type AppState = 'ONBOARDING' | 'READY' | 'WORKOUT' | 'SUMMARY';
