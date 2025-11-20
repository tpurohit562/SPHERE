import React, { useState } from 'react';
import { QuestionBankItem } from '../types';
import { ChevronDown, ChevronUp, Code, BookOpen, Calculator } from 'lucide-react';

interface QuestionBankProps {
  items: QuestionBankItem[];
}

export const QuestionBank: React.FC<QuestionBankProps> = ({ items }) => {
  return (
    <div className="space-y-4">
      {items.map((item, idx) => (
        <QuestionItem key={idx} item={item} />
      ))}
    </div>
  );
};

const QuestionItem: React.FC<{ item: QuestionBankItem }> = ({ item }) => {
  const [isOpen, setIsOpen] = useState(false);

  const getIcon = () => {
    switch (item.type) {
      case 'program': return <Code size={18} className="text-pink-500" />;
      case 'problem': return <Calculator size={18} className="text-blue-500" />;
      default: return <BookOpen size={18} className="text-emerald-500" />;
    }
  };

  const getBadgeColor = () => {
      switch (item.type) {
          case 'program': return 'bg-pink-100 text-pink-700';
          case 'problem': return 'bg-blue-100 text-blue-700';
          default: return 'bg-emerald-100 text-emerald-700';
      }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden transition-shadow hover:shadow-md">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <div className="flex items-center space-x-4">
           <div className={`p-2 rounded-lg ${item.type === 'program' ? 'bg-pink-50' : item.type === 'problem' ? 'bg-blue-50' : 'bg-emerald-50'}`}>
               {getIcon()}
           </div>
           <div className="flex-1">
               <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${getBadgeColor()} mb-1 inline-block`}>
                   {item.type}
               </span>
               <h4 className="font-medium text-slate-800 line-clamp-1 pr-4">{item.question}</h4>
           </div>
        </div>
        {isOpen ? <ChevronUp className="text-slate-400" /> : <ChevronDown className="text-slate-400" />}
      </button>
      
      {isOpen && (
        <div className="px-4 pb-6 pt-2 bg-slate-50 border-t border-slate-100">
          <div className="mb-4">
              <h5 className="text-xs font-bold text-slate-400 uppercase mb-2">Full Question</h5>
              <p className="text-slate-700">{item.question}</p>
          </div>
          <div>
              <h5 className="text-xs font-bold text-slate-400 uppercase mb-2">Solution / Answer</h5>
              <div className="bg-white p-4 rounded-lg border border-slate-200 font-mono text-sm text-slate-800 overflow-x-auto">
                 <pre className="whitespace-pre-wrap font-sans">{item.solution}</pre>
              </div>
          </div>
        </div>
      )}
    </div>
  );
};
