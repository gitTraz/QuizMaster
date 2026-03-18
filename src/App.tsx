import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  History, 
  Globe, 
  Atom, 
  Palette, 
  Music, 
  Brain,
  ChevronRight,
  RotateCcw,
  Loader2,
  Sparkles,
  Award,
  X,
  Zap,
  Star,
  Flame,
  Crown,
  BookOpen,
  BarChart2
} from 'lucide-react';
import { Difficulty, Question, UserProgress, Badge, UserBadge, UserStats } from './types';
import { generateQuizQuestions } from './services/geminiService';
import { QuizCard } from './components/QuizCard';
import { BadgeItem } from './components/BadgeItem';
import { StatsView } from './components/StatsView';

const BADGES: Badge[] = [
  { id: 'first_quiz', title: 'Premier Pas', description: 'Terminer votre premier quiz', iconName: 'Zap', color: 'bg-yellow-100 text-yellow-600' },
  { id: 'perfect_easy', title: 'Sans Faute', description: 'Score parfait en mode Facile', iconName: 'Star', color: 'bg-emerald-100 text-emerald-600' },
  { id: 'perfect_medium', title: 'Expert', description: 'Score parfait en mode Moyen', iconName: 'Flame', color: 'bg-orange-100 text-orange-600' },
  { id: 'perfect_hard', title: 'Légende', description: 'Score parfait en mode Difficile', iconName: 'Crown', color: 'bg-purple-100 text-purple-600' },
  { id: 'ten_quizzes', title: 'Persévérant', description: 'Terminer 10 quiz au total', iconName: 'BookOpen', color: 'bg-blue-100 text-blue-600' },
  { id: 'category_master', title: 'Spécialiste', description: 'Terminer tous les niveaux d\'un domaine', iconName: 'Award', color: 'bg-rose-100 text-rose-600' },
];

const CATEGORIES = [
  { id: 'Histoire', icon: History, color: 'bg-amber-100 text-amber-700' },
  { id: 'Géographie', icon: Globe, color: 'bg-blue-100 text-blue-700' },
  { id: 'Sciences', icon: Atom, color: 'bg-emerald-100 text-emerald-700' },
  { id: 'Art', icon: Palette, color: 'bg-purple-100 text-purple-700' },
  { id: 'Musique', icon: Music, color: 'bg-rose-100 text-rose-700' },
  { id: 'Culture Générale', icon: Brain, color: 'bg-indigo-100 text-indigo-700' },
];

const DIFFICULTIES = [
  { id: Difficulty.EASY, label: 'Facile', level: 1 },
  { id: Difficulty.MEDIUM, label: 'Moyen', level: 2 },
  { id: Difficulty.HARD, label: 'Difficile', level: 3 },
];

export default function App() {
  const [step, setStep] = useState<'category' | 'difficulty' | 'quiz' | 'result' | 'stats'>('category');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [progress, setProgress] = useState<UserProgress[]>([]);
  const [unlockedBadges, setUnlockedBadges] = useState<UserBadge[]>([]);
  const [showBadges, setShowBadges] = useState(false);
  const [newBadge, setNewBadge] = useState<Badge | null>(null);
  const [userStats, setUserStats] = useState<UserStats>({
    totalXp: 0,
    streak: 0,
    lastPlayDate: null,
    totalCorrectAnswers: 0,
    totalQuestionsAnswered: 0
  });

  useEffect(() => {
    const savedProgress = localStorage.getItem('quiz_progress');
    if (savedProgress) setProgress(JSON.parse(savedProgress));
    
    const savedBadges = localStorage.getItem('quiz_badges');
    if (savedBadges) setUnlockedBadges(JSON.parse(savedBadges));

    const savedStats = localStorage.getItem('quiz_stats');
    if (savedStats) {
      const parsedStats = JSON.parse(savedStats);
      setUserStats(parsedStats);
      checkStreak(parsedStats);
    }
  }, []);

  const checkStreak = (stats: UserStats) => {
    if (!stats.lastPlayDate) return;
    
    const today = new Date().setHours(0, 0, 0, 0);
    const lastPlay = new Date(stats.lastPlayDate).setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - lastPlay) / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      // Streak continues - we'll update it when they finish a quiz
    } else if (diffDays > 1) {
      // Streak broken
      const updatedStats = { ...stats, streak: 0 };
      setUserStats(updatedStats);
      localStorage.setItem('quiz_stats', JSON.stringify(updatedStats));
    }
  };

  const startQuiz = async (cat: string, diff: Difficulty) => {
    setLoading(true);
    setStep('quiz');
    try {
      const q = await generateQuizQuestions(cat, diff);
      setQuestions(q);
      setCurrentIndex(0);
      setScore(0);
      setSelectedAnswer(null);
    } catch (error) {
      console.error(error);
      setStep('category');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (answer: string) => {
    setSelectedAnswer(answer);
    if (answer === questions[currentIndex].correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
      setSelectedAnswer(null);
    } else {
      setStep('result');
      updateProgress();
    }
  };

  const updateProgress = () => {
    const newProgress = [...progress];
    const existingIndex = newProgress.findIndex(p => p.category === selectedCategory && p.difficulty === selectedDifficulty);
    
    if (existingIndex !== -1) {
      newProgress[existingIndex].highScore = Math.max(newProgress[existingIndex].highScore, score);
      newProgress[existingIndex].totalAttempts += 1;
    } else {
      newProgress.push({
        category: selectedCategory,
        difficulty: selectedDifficulty,
        highScore: score,
        totalAttempts: 1
      });
    }
    
    setProgress(newProgress);
    localStorage.setItem('quiz_progress', JSON.stringify(newProgress));
    updateStats();
    checkBadges(newProgress);
  };

  const updateStats = () => {
    const xpPerCorrect = selectedDifficulty === Difficulty.EASY ? 10 : selectedDifficulty === Difficulty.MEDIUM ? 25 : 50;
    const bonusXp = score === questions.length ? 100 : 0;
    const earnedXp = (score * xpPerCorrect) + bonusXp;

    const today = new Date().setHours(0, 0, 0, 0);
    let newStreak = userStats.streak;
    
    if (!userStats.lastPlayDate) {
      newStreak = 1;
    } else {
      const lastPlay = new Date(userStats.lastPlayDate).setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - lastPlay) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) newStreak += 1;
      else if (diffDays > 1) newStreak = 1;
    }

    const updatedStats: UserStats = {
      totalXp: userStats.totalXp + earnedXp,
      streak: newStreak,
      lastPlayDate: Date.now(),
      totalCorrectAnswers: userStats.totalCorrectAnswers + score,
      totalQuestionsAnswered: userStats.totalQuestionsAnswered + questions.length
    };

    setUserStats(updatedStats);
    localStorage.setItem('quiz_stats', JSON.stringify(updatedStats));
  };

  const checkBadges = (currentProgress: UserProgress[]) => {
    const newlyUnlocked: UserBadge[] = [...unlockedBadges];
    const totalAttempts = currentProgress.reduce((acc, p) => acc + p.totalAttempts, 0);
    const isPerfect = score === questions.length;

    const unlock = (id: string) => {
      if (!newlyUnlocked.find(b => b.badgeId === id)) {
        newlyUnlocked.push({ badgeId: id, unlockedAt: Date.now() });
        const badge = BADGES.find(b => b.id === id);
        if (badge) setNewBadge(badge);
      }
    };

    // First quiz
    if (totalAttempts >= 1) unlock('first_quiz');

    // Perfect scores
    if (isPerfect) {
      if (selectedDifficulty === Difficulty.EASY) unlock('perfect_easy');
      if (selectedDifficulty === Difficulty.MEDIUM) unlock('perfect_medium');
      if (selectedDifficulty === Difficulty.HARD) unlock('perfect_hard');
    }

    // Ten quizzes
    if (totalAttempts >= 10) unlock('ten_quizzes');

    // Category master (all 3 difficulties for current category)
    const catProgress = currentProgress.filter(p => p.category === selectedCategory);
    if (catProgress.length === 3) unlock('category_master');

    if (newlyUnlocked.length > unlockedBadges.length) {
      setUnlockedBadges(newlyUnlocked);
      localStorage.setItem('quiz_badges', JSON.stringify(newlyUnlocked));
    }
  };

  const reset = () => {
    setStep('category');
    setSelectedCategory('');
    setQuestions([]);
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      <main className="max-w-md mx-auto px-6 py-12 min-h-screen flex flex-col">
        
        {/* Header */}
        <header className="mb-12 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">QuizMaster</h1>
            <p className="text-zinc-500 text-sm">Apprendre en s'amusant</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setStep('stats')}
              className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-black/5 flex items-center justify-center hover:bg-zinc-50 transition-colors"
            >
              <BarChart2 className="w-6 h-6 text-indigo-500" />
            </button>
            <button 
              onClick={() => setShowBadges(true)}
              className="w-12 h-12 bg-white rounded-2xl shadow-sm border border-black/5 flex items-center justify-center hover:bg-zinc-50 transition-colors relative"
            >
              <Award className="w-6 h-6 text-amber-500" />
              {unlockedBadges.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-zinc-900 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#F5F5F5]">
                  {unlockedBadges.length}
                </span>
              )}
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {step === 'category' && (
            <motion.div
              key="category"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <h2 className="text-xl font-semibold mb-6">Choisissez un domaine</h2>
              <div className="grid grid-cols-1 gap-4">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setStep('difficulty');
                    }}
                    className="group bg-white p-5 rounded-3xl border border-black/5 shadow-sm hover:shadow-md transition-all flex items-center justify-between text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl ${cat.color} flex items-center justify-center`}>
                        <cat.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <span className="font-semibold block">{cat.id}</span>
                        <span className="text-xs text-zinc-400">
                          {progress.find(p => p.category === cat.id)?.totalAttempts || 0} tentatives
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-zinc-300 group-hover:text-zinc-900 transition-colors" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'difficulty' && (
            <motion.div
              key="difficulty"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1"
            >
              <button 
                onClick={() => setStep('category')}
                className="text-sm text-zinc-400 mb-6 hover:text-zinc-900"
              >
                ← Retour aux catégories
              </button>
              <h2 className="text-xl font-semibold mb-2">Niveau de difficulté</h2>
              <p className="text-zinc-500 text-sm mb-8">Plus c'est dur, plus vous apprenez !</p>
              
              <div className="space-y-4">
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff.id}
                    onClick={() => {
                      setSelectedDifficulty(diff.id);
                      startQuiz(selectedCategory, diff.id);
                    }}
                    className="w-full bg-white p-6 rounded-3xl border border-black/5 shadow-sm hover:border-zinc-900 transition-all text-left flex items-center justify-between group"
                  >
                    <div>
                      <span className="text-lg font-bold block">{diff.label}</span>
                      <div className="flex gap-1 mt-1">
                        {[1, 2, 3].map(i => (
                          <div 
                            key={i} 
                            className={`h-1 w-6 rounded-full ${i <= diff.level ? 'bg-zinc-900' : 'bg-zinc-100'}`} 
                          />
                        ))}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center group-hover:bg-zinc-900 group-hover:text-white transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 'quiz' && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex flex-col items-center justify-center"
            >
              {loading ? (
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-zinc-900 animate-spin mx-auto mb-4" />
                  <p className="text-zinc-500 font-medium">Génération de votre quiz personnalisé...</p>
                  <p className="text-xs text-zinc-400 mt-2 italic">L'IA prépare des questions stimulantes</p>
                </div>
              ) : questions.length > 0 ? (
                <>
                  <div className="w-full mb-8 flex items-center justify-between px-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                      Question {currentIndex + 1} / {questions.length}
                    </span>
                    <div className="h-1.5 w-32 bg-zinc-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-zinc-900 transition-all duration-500" 
                        style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                      />
                    </div>
                  </div>
                  <QuizCard
                    question={questions[currentIndex]}
                    onAnswer={handleAnswer}
                    selectedAnswer={selectedAnswer}
                    isCorrect={selectedAnswer === questions[currentIndex].correctAnswer}
                    onNext={nextQuestion}
                    isLast={currentIndex === questions.length - 1}
                  />
                </>
              ) : (
                <div className="text-center">
                  <p>Une erreur est survenue lors de la génération.</p>
                  <button onClick={reset} className="mt-4 text-zinc-900 font-bold underline">Recommencer</button>
                </div>
              )}
            </motion.div>
          )}

          {step === 'stats' && (
            <StatsView 
              stats={userStats}
              unlockedBadgesCount={unlockedBadges.length}
              totalBadgesCount={BADGES.length}
              onBack={() => setStep('category')}
            />
          )}

          {step === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 flex flex-col items-center justify-center text-center"
            >
              <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mb-6 relative">
                <Trophy className="w-12 h-12 text-amber-500" />
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -top-2 -right-2"
                >
                  <Sparkles className="w-8 h-8 text-amber-400 fill-amber-400" />
                </motion.div>
              </div>
              
              <h2 className="text-3xl font-bold mb-2">Quiz Terminé !</h2>
              <p className="text-zinc-500 mb-8">Excellent travail en {selectedCategory}</p>

              <div className="bg-white w-full rounded-3xl p-8 border border-black/5 shadow-sm mb-8">
                <div className="text-5xl font-black text-zinc-900 mb-2">
                  {score} <span className="text-2xl text-zinc-300">/ {questions.length}</span>
                </div>
                <p className="text-sm font-medium text-zinc-400 uppercase tracking-widest">Score Final</p>
              </div>

              <div className="w-full space-y-3">
                <button
                  onClick={() => startQuiz(selectedCategory, selectedDifficulty)}
                  className="w-full py-4 bg-zinc-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-colors"
                >
                  <RotateCcw className="w-5 h-5" />
                  Réessayer ce niveau
                </button>
                <button
                  onClick={reset}
                  className="w-full py-4 bg-white text-zinc-900 border border-zinc-200 rounded-2xl font-bold hover:bg-zinc-50 transition-colors"
                >
                  Changer de domaine
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Badges Modal */}
        <AnimatePresence>
          {showBadges && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
              onClick={() => setShowBadges(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-[#F5F5F5] w-full max-w-md rounded-[40px] p-8 shadow-2xl overflow-hidden relative"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-2xl font-bold">Vos Badges</h2>
                    <p className="text-zinc-500 text-sm">{unlockedBadges.length} débloqués sur {BADGES.length}</p>
                  </div>
                  <button 
                    onClick={() => setShowBadges(false)}
                    className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-black/5 shadow-sm"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  {BADGES.map(badge => (
                    <BadgeItem 
                      key={badge.id} 
                      badge={badge} 
                      isUnlocked={!!unlockedBadges.find(ub => ub.badgeId === badge.id)} 
                    />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* New Badge Notification */}
        <AnimatePresence>
          {newBadge && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-8 left-6 right-6 z-[60] bg-zinc-900 text-white p-6 rounded-3xl shadow-2xl flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${newBadge.color}`}>
                <Award className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-1">Nouveau Badge Débloqué !</p>
                <h3 className="font-bold text-lg leading-tight">{newBadge.title}</h3>
              </div>
              <button 
                onClick={() => setNewBadge(null)}
                className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
