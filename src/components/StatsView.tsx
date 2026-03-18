import React from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  Flame, 
  Target, 
  TrendingUp, 
  Award,
  ChevronLeft,
  BarChart3
} from 'lucide-react';
import { UserStats, UserBadge, Badge } from '../types';

interface StatsViewProps {
  stats: UserStats;
  unlockedBadgesCount: number;
  totalBadgesCount: number;
  onBack: () => void;
}

export const StatsView: React.FC<StatsViewProps> = ({ 
  stats, 
  unlockedBadgesCount, 
  totalBadgesCount, 
  onBack 
}) => {
  const accuracy = stats.totalQuestionsAnswered > 0 
    ? Math.round((stats.totalCorrectAnswers / stats.totalQuestionsAnswered) * 100) 
    : 0;

  const level = Math.floor(stats.totalXp / 1000) + 1;
  const xpInCurrentLevel = stats.totalXp % 1000;
  const progressToNextLevel = (xpInCurrentLevel / 1000) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1"
    >
      <button 
        onClick={onBack}
        className="text-sm text-zinc-400 mb-6 hover:text-zinc-900 flex items-center gap-1"
      >
        <ChevronLeft className="w-4 h-4" />
        Retour
      </button>

      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold">Votre Profil</h2>
        <div className="bg-zinc-900 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
          Niveau {level}
        </div>
      </div>

      {/* XP Progress Bar */}
      <div className="bg-white p-6 rounded-3xl border border-black/5 shadow-sm mb-6">
        <div className="flex justify-between items-end mb-2">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Progression XP</span>
          <span className="text-sm font-bold">{stats.totalXp} XP</span>
        </div>
        <div className="h-3 w-full bg-zinc-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progressToNextLevel}%` }}
            className="h-full bg-indigo-500"
          />
        </div>
        <p className="text-[10px] text-zinc-400 mt-2 text-right">
          {1000 - xpInCurrentLevel} XP avant le niveau {level + 1}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white p-5 rounded-3xl border border-black/5 shadow-sm">
          <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center mb-3">
            <Flame className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold">{stats.streak}</p>
          <p className="text-xs text-zinc-400 font-medium">Jours de Streak</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/5 shadow-sm">
          <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-3">
            <Target className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold">{accuracy}%</p>
          <p className="text-xs text-zinc-400 font-medium">Précision</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/5 shadow-sm">
          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-3">
            <Zap className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold">{stats.totalCorrectAnswers}</p>
          <p className="text-xs text-zinc-400 font-medium">Réponses Justes</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/5 shadow-sm">
          <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-3">
            <Award className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold">{unlockedBadgesCount}</p>
          <p className="text-xs text-zinc-400 font-medium">Badges Gagnés</p>
        </div>
      </div>

      {/* Activity Summary */}
      <div className="bg-zinc-900 text-white p-6 rounded-[32px] shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold">Résumé d'activité</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-zinc-400 text-sm">Questions tentées</span>
              <span className="font-bold">{stats.totalQuestionsAnswered}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400 text-sm">Taux de réussite</span>
              <span className="font-bold text-emerald-400">{accuracy}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-400 text-sm">Badges restants</span>
              <span className="font-bold text-amber-400">{totalBadgesCount - unlockedBadgesCount}</span>
            </div>
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl" />
      </div>
    </motion.div>
  );
};
