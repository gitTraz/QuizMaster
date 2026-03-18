import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Badge } from '../types';

interface BadgeItemProps {
  badge: Badge;
  isUnlocked: boolean;
}

export const BadgeItem: React.FC<BadgeItemProps> = ({ badge, isUnlocked }) => {
  const Icon = (Icons as any)[badge.iconName] || Icons.Award;

  return (
    <div className={`relative flex flex-col items-center p-4 rounded-3xl border transition-all ${
      isUnlocked 
        ? 'bg-white border-black/5 shadow-sm' 
        : 'bg-zinc-50 border-zinc-100 opacity-40 grayscale'
    }`}>
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 ${isUnlocked ? badge.color : 'bg-zinc-200 text-zinc-400'}`}>
        <Icon className="w-6 h-6" />
      </div>
      <span className="text-xs font-bold text-center leading-tight mb-1">{badge.title}</span>
      <span className="text-[10px] text-zinc-400 text-center leading-tight">{badge.description}</span>
      
      {isUnlocked && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-white"
        >
          <Icons.Check className="w-3 h-3 text-white" />
        </motion.div>
      )}
    </div>
  );
};
