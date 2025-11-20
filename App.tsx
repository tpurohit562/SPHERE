import React, { useState, useEffect } from 'react';
import { User, ViewState, GeneratedContent } from './types';
import { Login } from './components/Login';
import { MatchGame, QuizGame } from './components/GameSection';
import { MindMap } from './components/MindMap';
import { QuestionBank } from './components/QuestionBank';
import { AIBot } from './components/AIBot';
import { generateStudyContent } from './services/geminiService';
import { 
  Search, 
  BrainCircuit, 
  BookOpen, 
  Gamepad2, 
  Library, 
  Trophy, 
  LogOut,
  Sparkles,
  Loader2,
  Volume2,
  VolumeX,
  Languages,
  Puzzle,
  GraduationCap
} from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [viewState, setViewState] = useState<ViewState>(ViewState.LOGIN);
  const [searchTopic, setSearchTopic] = useState('');
  const [language, setLanguage] = useState('English');
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [activeTab, setActiveTab] = useState<'theory' | 'mindmap' | 'match' | 'quiz' | 'bank'>('theory');
  const [loadingMsg, setLoadingMsg] = useState('Initializing AI...');
  const [error, setError] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const SUPPORTED_LANGUAGES = [
    { name: 'English', code: 'en-US' },
    { name: 'Hindi', code: 'hi-IN' },
    { name: 'Spanish', code: 'es-ES' },
    { name: 'French', code: 'fr-FR' },
    { name: 'German', code: 'de-DE' },
    { name: 'Japanese', code: 'ja-JP' },
    { name: 'Chinese', code: 'zh-CN' },
  ];

  // Cleanup speech on unmount or state change
  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handleSpeak = (text: string) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    } else {
      window.speechSynthesis.cancel(); // clear any existing
      const utterance = new SpeechSynthesisUtterance(text);
      const selectedLang = SUPPORTED_LANGUAGES.find(l => l.name === language);
      utterance.lang = selectedLang?.code || 'en-US';
      
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  // Gamification thresholds
  const updateBadges = (currentScore: number): string[] => {
    const badges = ['Novice Explorer'];
    if (currentScore >= 50) badges.push('Knowledge Seeker');
    if (currentScore >= 100) badges.push('Puzzle Master');
    if (currentScore >= 200) badges.push('PlaySphere Scholar');
    return badges;
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
    setViewState(ViewState.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    setViewState(ViewState.LOGIN);
    setContent(null);
    setSearchTopic('');
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTopic.trim()) return;

    setViewState(ViewState.LOADING);
    setError('');
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    
    const loadingMessages = [
      "Consulting the archives of wisdom...",
      "Constructing mind maps...",
      "Designing puzzles for you...",
      "Gathering theory and examples...",
      "Almost ready..."
    ];
    
    let msgIdx = 0;
    const interval = setInterval(() => {
      setLoadingMsg(loadingMessages[msgIdx % loadingMessages.length]);
      msgIdx++;
    }, 2000);

    try {
      const data = await generateStudyContent(searchTopic, language);
      setContent(data);
      setActiveTab('theory'); // Default to theory
      setViewState(ViewState.CONTENT);
    } catch (err) {
      console.error(err);
      setError("Failed to generate content. Please try a different topic or check your connection.");
      setViewState(ViewState.DASHBOARD);
    } finally {
      clearInterval(interval);
    }
  };

  const handleScoreUpdate = (points: number) => {
    if (!user) return;
    const newScore = user.score + points;
    const newBadges = updateBadges(newScore);
    setUser({ ...user, score: newScore, badges: newBadges });
  };

  // --- Renders ---

  if (viewState === ViewState.LOGIN) {
    return <Login onLogin={handleLogin} />;
  }

  if (viewState === ViewState.LOADING) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-indigo-50">
        <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mb-6" />
        <h2 className="text-2xl font-bold text-slate-800 animate-pulse">{loadingMsg}</h2>
        <p className="text-slate-500 mt-2">Generating content in {language}...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-10 relative">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center cursor-pointer" onClick={() => setViewState(ViewState.DASHBOARD)}>
              <div className="bg-indigo-600 p-2 rounded-lg mr-3">
                <Sparkles className="text-white h-5 w-5" />
              </div>
              <span className="font-bold text-xl text-slate-900 hidden sm:block">PlaySphere</span>
            </div>
            
            <div className="flex items-center space-x-4">
                {/* Language Selector */}
               <div className="relative group hidden md:block">
                 <div className="flex items-center space-x-1 bg-slate-100 px-3 py-2 rounded-lg cursor-pointer">
                    <Languages size={16} className="text-slate-500" />
                    <select 
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-transparent text-sm font-medium text-slate-700 border-none focus:ring-0 cursor-pointer"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.name} value={lang.name}>{lang.name}</option>
                      ))}
                    </select>
                 </div>
               </div>

               <div className="hidden md:flex flex-col items-end mr-4">
                  <span className="text-sm font-bold text-slate-900">{user?.name}</span>
                  <div className="flex items-center space-x-2">
                      <span className="text-xs text-indigo-600 font-semibold">{user?.score} pts</span>
                      <span className="text-xs text-slate-400">|</span>
                      <span className="text-xs text-emerald-600 font-medium">{user?.badges[user.badges.length - 1]}</span>
                  </div>
               </div>
               <button 
                 onClick={handleLogout} 
                 className="text-slate-500 hover:text-red-500 transition-colors p-2"
                 title="Logout"
               >
                 <LogOut size={20} />
               </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Dashboard View / Search Bar */}
        {(viewState === ViewState.DASHBOARD || viewState === ViewState.CONTENT) && (
          <div className={`transition-all duration-500 ${viewState === ViewState.CONTENT ? 'mb-8' : 'min-h-[60vh] flex flex-col justify-center items-center'}`}>
            
            {viewState === ViewState.DASHBOARD && (
               <div className="text-center mb-10">
                  <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-4 tracking-tight">
                    PlaySphere
                  </h1>
                  <p className="text-xl md:text-2xl font-medium text-indigo-600 mb-6">
                    Curiosity-Based Learning Platform
                  </p>
                  <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                    Enter any topic—Physics, Python, History, you name it. We'll generate games, mind maps, and quizzes instantly.
                  </p>
               </div>
            )}

            <div className="w-full max-w-2xl space-y-4">
                {/* Mobile Language Selector */}
                <div className="md:hidden flex justify-end mb-2">
                     <select 
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-white text-sm font-medium text-slate-700 border border-slate-300 rounded-lg p-2"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang.name} value={lang.name}>{lang.name}</option>
                      ))}
                    </select>
                </div>

                <form onSubmit={handleSearch} className="w-full relative">
                <div className="relative group">
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-200"></div>
                    <div className="relative flex items-center bg-white rounded-xl shadow-lg">
                    <Search className="absolute left-4 text-slate-500" />
                    <input
                        type="text"
                        value={searchTopic}
                        onChange={(e) => setSearchTopic(e.target.value)}
                        placeholder={`Search for a topic in ${language}...`}
                        className="w-full py-4 pl-12 pr-32 rounded-xl border-none focus:ring-0 text-lg text-black placeholder-slate-500"
                    />
                    <button 
                        type="submit"
                        disabled={!searchTopic.trim()}
                        className="absolute right-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Generate
                    </button>
                    </div>
                </div>
                {error && <p className="text-red-500 mt-4 text-center">{error}</p>}
                </form>
            </div>

            {/* Dashboard Badges Display */}
            {viewState === ViewState.DASHBOARD && user && (
                <div className="mt-16 w-full max-w-4xl">
                    <h3 className="text-slate-400 font-bold text-sm uppercase tracking-wider mb-4 text-center">Your Achievements</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {['Novice Explorer', 'Knowledge Seeker', 'Puzzle Master', 'PlaySphere Scholar'].map((badge) => {
                            const earned = user.badges.includes(badge);
                            return (
                                <div key={badge} className={`flex flex-col items-center p-4 rounded-xl border ${earned ? 'bg-white border-indigo-100 shadow-sm' : 'bg-slate-50 border-slate-100 opacity-60 grayscale'}`}>
                                    <div className={`p-3 rounded-full mb-3 ${earned ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-400'}`}>
                                        <Trophy size={24} />
                                    </div>
                                    <span className="text-xs font-bold text-center text-slate-700">{badge}</span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
          </div>
        )}

        {/* Content View */}
        {viewState === ViewState.CONTENT && content && (
          <div className="animate-fadeIn pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
               <h2 className="text-3xl font-bold text-slate-900 capitalize">{content.topic}</h2>
               <div className="flex space-x-2 mt-4 md:mt-0 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                  {[
                    { id: 'theory', label: 'Theory', icon: BookOpen },
                    { id: 'mindmap', label: 'Mind Map', icon: BrainCircuit },
                    { id: 'match', label: 'Match Game', icon: Puzzle },
                    { id: 'quiz', label: 'Quiz', icon: GraduationCap },
                    { id: 'bank', label: 'Q-Bank', icon: Library },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as any)}
                      className={`flex items-center space-x-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all whitespace-nowrap shadow-sm border ${
                        activeTab === tab.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md transform scale-105'
                          : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50 hover:text-slate-700'
                      }`}
                    >
                      <tab.icon size={18} />
                      <span>{tab.label}</span>
                    </button>
                  ))}
               </div>
            </div>

            <div className="bg-white min-h-[500px] rounded-3xl shadow-xl border border-slate-100 p-6 md:p-8 relative overflow-hidden">
              
              {activeTab === 'theory' && (
                <div className="animate-fadeIn">
                   <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
                       <h3 className="text-xl font-extrabold text-slate-800 flex items-center">
                          <BookOpen className="mr-2 text-indigo-500" /> Study Material
                       </h3>
                       <button 
                         onClick={() => handleSpeak(content.theory)}
                         className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-bold transition-colors shadow-sm ${
                             isSpeaking 
                             ? 'bg-red-50 text-red-600 border border-red-100 hover:bg-red-100' 
                             : 'bg-indigo-50 text-indigo-600 border border-indigo-100 hover:bg-indigo-100'
                         }`}
                       >
                           {isSpeaking ? <VolumeX size={18} /> : <Volume2 size={18} />}
                           <span>{isSpeaking ? 'Stop Reading' : 'Read Aloud'}</span>
                       </button>
                   </div>
                    <div className="prose prose-lg prose-indigo max-w-none">
                    <div className="space-y-4 text-slate-700 leading-relaxed">
                        {content.theory.split('\n').map((line, i) => {
                            if (line.startsWith('# ')) return <h1 key={i} className="text-3xl font-extrabold text-slate-900 mb-4 mt-6">{line.replace('# ', '')}</h1>;
                            if (line.startsWith('## ')) return <h2 key={i} className="text-2xl font-bold text-slate-800 mt-8 mb-4 pb-2 border-b border-slate-100">{line.replace('## ', '')}</h2>;
                            if (line.startsWith('### ')) return <h3 key={i} className="text-xl font-bold text-slate-800 mt-6 mb-3">{line.replace('### ', '')}</h3>;
                            if (line.startsWith('- ')) return <li key={i} className="ml-4 list-disc pl-2 mb-2 marker:text-indigo-400">{line.replace('- ', '')}</li>;
                            if (line.trim() === '') return <br key={i} />;
                            return <p key={i} className="mb-3">{line}</p>;
                        })}
                    </div>
                    </div>
                </div>
              )}

              {activeTab === 'mindmap' && (
                <div className="animate-fadeIn h-full">
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <BrainCircuit className="mr-2 text-indigo-500" /> 
                    Visualization: {content.topic}
                  </h3>
                  <div className="bg-slate-50 rounded-xl border border-slate-200 p-2 h-[600px]">
                     <MindMap data={content.mindMap} />
                  </div>
                </div>
              )}

              {activeTab === 'match' && (
                <div className="animate-fadeIn">
                    <MatchGame 
                    pairs={content.matchPairs} 
                    onScoreUpdate={handleScoreUpdate} 
                    />
                </div>
              )}

              {activeTab === 'quiz' && (
                  <div className="animate-fadeIn">
                    <QuizGame 
                        questions={content.quiz} 
                        onScoreUpdate={handleScoreUpdate} 
                    />
                  </div>
              )}

              {activeTab === 'bank' && (
                <div className="animate-fadeIn">
                  <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                    <Library className="mr-2 text-emerald-500" /> 
                    Question Bank
                  </h3>
                  <QuestionBank items={content.questionBank} />
                </div>
              )}
            </div>
          </div>
        )}
      </main>
      
      {/* AI Mentor Bot */}
      {user && <AIBot topic={content?.topic || null} userName={user.name} />}
    </div>
  );
};

export default App;