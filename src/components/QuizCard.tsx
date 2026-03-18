import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle, ArrowRight, Info } from 'lucide-react';
import { Question } from '../types';

interface QuizCardProps {
  question: Question;
  onAnswer: (answer: string) => void;
  selectedAnswer: string | null;
  isCorrect: boolean | null;
  onNext: () => void;
  isLast: boolean;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  question,
  onAnswer,
  selectedAnswer,
  isCorrect,
  onNext,
  isLast
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-md bg-white rounded-3xl p-6 shadow-sm border border-black/5"
    >
      <h2 className="text-xl font-semibold text-zinc-900 mb-6 leading-tight">
        {question.text}
      </h2>

      <div className="space-y-3">
        {question.options.map((option) => {
          const isSelected = selectedAnswer === option;
          const isAnswerCorrect = option === question.correctAnswer;
          
          let buttonClass = "w-full p-4 text-left rounded-2xl border transition-all duration-200 flex items-center justify-between ";
          
          if (selectedAnswer) {
            if (isAnswerCorrect) {
              buttonClass += "bg-emerald-50 border-emerald-200 text-emerald-700";
            } else if (isSelected) {
              buttonClass += "bg-rose-50 border-rose-200 text-rose-700";
            } else {
              buttonClass += "bg-zinc-50 border-zinc-100 text-zinc-400 opacity-50";
            }
          } else {
            buttonClass += "bg-white border-zinc-200 hover:border-zinc-400 text-zinc-700 hover:bg-zinc-50";
          }

          return (
            <button
              key={option}
              onClick={() => !selectedAnswer && onAnswer(option)}
              disabled={!!selectedAnswer}
              className={buttonClass}
            >
              <span className="font-medium">{option}</span>
              {selectedAnswer && isAnswerCorrect && <CheckCircle2 className="w-5 h-5" />}
              {selectedAnswer && isSelected && !isAnswerCorrect && <XCircle className="w-5 h-5" />}
            </button>
          );
        })}
      </div>

      {selectedAnswer && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mt-6 pt-6 border-t border-zinc-100"
        >
          <div className="flex items-start gap-3 bg-zinc-50 p-4 rounded-2xl mb-6">
            <Info className="w-5 h-5 text-zinc-400 mt-0.5 shrink-0" />
            <p className="text-sm text-zinc-600 italic">
              {question.explanation}
            </p>
          </div>

          <button
            onClick={onNext}
            className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors"
          >
            {isLast ? "Voir les résultats" : "Question suivante"}
            <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      )}
    </motion.div>
  );
};
