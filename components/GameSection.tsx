import React, { useState, useEffect } from 'react';
import { MatchPair, QuizQuestion } from '../types';
import { CheckCircle, XCircle, HelpCircle, Award } from 'lucide-react';

// --- Match Game Component ---

export const MatchGame: React.FC<{ pairs: MatchPair[]; onScoreUpdate: (n: number) => void }> = ({ pairs, onScoreUpdate }) => {
  const [leftItems, setLeftItems] = useState<MatchPair[]>([]);
  const [rightItems, setRightItems] = useState<MatchPair[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matches, setMatches] = useState<Set<number>>(new Set());
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    // Initialize and shuffle
    setLeftItems(pairs);
    setRightItems([...pairs].sort(() => Math.random() - 0.5));
    setMatches(new Set());
    setFeedback('');
    setSelectedLeft(null);
  }, [pairs]);

  const handleLeftClick = (id: number) => {
    if (matches.has(id)) return;
    setSelectedLeft(id);
    setWrongAttempt(false);
    setFeedback('');
  };

  const handleRightClick = (id: number) => {
    if (matches.has(id)) return;
    if (selectedLeft === null) return;

    if (selectedLeft === id) {
      // Correct match
      const newMatches = new Set(matches);
      newMatches.add(id);
      setMatches(newMatches);
      setSelectedLeft(null);
      onScoreUpdate(10);
      setFeedback('Correct Match! +10 Points');
      if (newMatches.size === pairs.length) {
        setFeedback('All matched! Great job! +50 Bonus');
        onScoreUpdate(50);
      }
    } else {
      // Wrong match
      setWrongAttempt(true);
      setFeedback('Incorrect match. Try again.');
      setTimeout(() => setWrongAttempt(false), 1000);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden p-6">
      <div className="flex justify-between items-center mb-6">
         <h3 className="font-bold text-lg text-slate-800 flex items-center">
            <span className="bg-indigo-100 text-indigo-600 p-2 rounded-lg mr-3">
                🧩
            </span>
            Match the Terms
         </h3>
         {feedback && (
             <span className={`text-sm font-semibold px-3 py-1 rounded-full animate-bounce ${feedback.includes('Correct') || feedback.includes('Great') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                 {feedback}
             </span>
         )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column (Terms) */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Terms</h4>
          {leftItems.map((item) => (
            <div
              key={item.id}
              onClick={() => handleLeftClick(item.id)}
              className={`p-4 rounded-lg cursor-pointer border-2 transition-all duration-200 shadow-sm ${
                matches.has(item.id)
                  ? 'bg-green-50 border-green-200 opacity-50'
                  : selectedLeft === item.id
                  ? 'bg-indigo-50 border-indigo-500 shadow-md scale-[1.02]'
                  : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow'
              }`}
            >
              <span className="font-medium text-slate-700">{item.term}</span>
            </div>
          ))}
        </div>

        {/* Right Column (Definitions) */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Definitions</h4>
          {rightItems.map((item) => (
            <div
              key={item.id}
              onClick={() => handleRightClick(item.id)}
              className={`p-4 rounded-lg cursor-pointer border-2 transition-all duration-200 shadow-sm ${
                matches.has(item.id)
                  ? 'bg-green-50 border-green-200 opacity-50'
                  : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow'
              } ${wrongAttempt && selectedLeft !== null && !matches.has(item.id) ? 'animate-pulse' : ''}`}
            >
              <span className="text-sm text-slate-600">{item.definition}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// --- Quiz Game Component ---

export const QuizGame: React.FC<{ questions: QuizQuestion[]; onScoreUpdate: (n: number) => void }> = ({ questions, onScoreUpdate }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Reset state when questions change
  useEffect(() => {
      setCurrentIdx(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
  }, [questions]);

  const currentQ = questions[currentIdx];

  const handleOptionClick = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    if (idx === currentQ.correctAnswer) {
      onScoreUpdate(20);
    }
  };

  const nextQuestion = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setShowHint(false);
    }
  };

  if (!currentQ) return <div>Loading...</div>;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
        <div className="flex items-center space-x-2">
             <span className="bg-purple-100 text-purple-600 p-2 rounded-lg">
                <Award size={20} />
            </span>
            <span className="text-sm font-bold text-indigo-600 tracking-wider">QUESTION {currentIdx + 1} / {questions.length}</span>
        </div>
        <button
           onClick={() => setShowHint(!showHint)}
           className="flex items-center space-x-1 text-amber-600 hover:text-amber-700 text-sm font-medium transition-colors bg-amber-50 px-3 py-1 rounded-full"
        >
          <HelpCircle size={16} />
          <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
        </button>
      </div>

      {showHint && (
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg mb-6 text-sm text-amber-900 animate-fadeIn flex items-start">
          <span className="mr-2 text-lg">💡</span>
          <p><strong>Hint:</strong> {currentQ.hint}</p>
        </div>
      )}

      <h3 className="text-xl md:text-2xl font-bold text-slate-900 mb-8 leading-snug">{currentQ.question}</h3>

      <div className="space-y-4 mb-8">
        {currentQ.options.map((opt, idx) => {
          let btnClass = "w-full text-left p-5 rounded-xl border-2 transition-all duration-200 relative overflow-hidden group ";
          if (isAnswered) {
            if (idx === currentQ.correctAnswer) btnClass += "bg-green-50 border-green-500 text-green-800";
            else if (idx === selectedOption) btnClass += "bg-red-50 border-red-500 text-red-800";
            else btnClass += "bg-white border-slate-100 text-slate-400 opacity-60";
          } else {
            btnClass += "bg-white border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 text-slate-700 hover:shadow-md";
          }

          return (
            <button
              key={idx}
              onClick={() => handleOptionClick(idx)}
              disabled={isAnswered}
              className={btnClass}
            >
              <div className="flex items-center justify-between">
                  <span className="font-semibold text-lg">{opt}</span>
                  {isAnswered && idx === currentQ.correctAnswer && (
                    <CheckCircle className="text-green-600" size={24} />
                  )}
                  {isAnswered && idx === selectedOption && idx !== currentQ.correctAnswer && (
                    <XCircle className="text-red-600" size={24} />
                  )}
              </div>
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100 mb-6 animate-fadeIn">
          <p className="font-bold text-indigo-900 mb-1 flex items-center">
              ℹ️ Explanation
          </p>
          <p className="text-indigo-800 text-sm leading-relaxed">{currentQ.explanation}</p>
        </div>
      )}

      <div className="flex justify-end pt-4 border-t border-slate-100">
         {isAnswered && currentIdx < questions.length - 1 ? (
           <button
             onClick={nextQuestion}
             className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-transform transform hover:scale-105 shadow-lg hover:shadow-xl"
           >
             Next Question →
           </button>
         ) : isAnswered && (
             <div className="flex items-center bg-green-100 text-green-800 px-6 py-3 rounded-xl font-bold">
                 <Award className="mr-2" /> Quiz Completed!
             </div>
         )}
      </div>
    </div>
  );
};