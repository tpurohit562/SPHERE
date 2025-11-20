import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Sparkles, Bot, Loader2 } from 'lucide-react';
import { getMentorChat } from '../services/geminiService';
import { Chat } from "@google/genai";

interface AIBotProps {
  topic: string | null;
  userName: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const AIBot: React.FC<AIBotProps> = ({ topic, userName }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize chat when topic changes or component mounts
    chatRef.current = getMentorChat(topic);
    setMessages([{
        role: 'model',
        text: topic 
            ? `Hi ${userName}! I see you're learning about ${topic}. How can I help you master this? 🚀`
            : `Hello ${userName}! I'm your PlaySphere Mentor. What are you curious about today? ✨`
    }]);
  }, [topic, userName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || !chatRef.current) return;

    const userMsg = inputText.trim();
    setInputText('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);

    try {
      const result = await chatRef.current.sendMessage({ message: userMsg });
      const responseText = result.text || "I'm thinking... ask me again?";
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      console.error("Chat error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Oops! My connection wavered. Can you say that again?" }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {/* Chat Window */}
      {isOpen && (
        <div className="bg-white w-80 sm:w-96 h-[500px] rounded-2xl shadow-2xl border border-indigo-100 flex flex-col mb-4 overflow-hidden animate-slideUp">
          {/* Header */}
          <div className="bg-indigo-600 p-4 flex justify-between items-center">
            <div className="flex items-center space-x-2 text-white">
               <div className="bg-white/20 p-1.5 rounded-full">
                   <Bot size={20} />
               </div>
               <div>
                   <h3 className="font-bold text-sm">PlaySphere Mentor</h3>
                   <p className="text-xs text-indigo-200">Always here to help</p>
               </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
             {messages.map((msg, idx) => (
               <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 shadow-sm border border-slate-200 rounded-tl-none'
                  }`}>
                      {msg.text}
                  </div>
               </div>
             ))}
             {isLoading && (
                 <div className="flex justify-start">
                     <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-200">
                         <Loader2 size={16} className="animate-spin text-indigo-600" />
                     </div>
                 </div>
             )}
             <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 bg-white border-t border-slate-100">
             <div className="flex items-center bg-slate-100 rounded-full px-4 py-2">
                 <input 
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyPress}
                    placeholder="Ask me anything..."
                    className="flex-1 bg-transparent text-sm text-slate-800 placeholder-slate-500 focus:outline-none"
                 />
                 <button 
                    onClick={handleSend}
                    disabled={!inputText.trim() || isLoading}
                    className="ml-2 p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                 >
                     <Send size={16} />
                 </button>
             </div>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group flex items-center justify-center w-14 h-14 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full shadow-xl hover:shadow-2xl hover:scale-110 transition-all duration-300"
      >
        {isOpen ? (
            <X size={28} />
        ) : (
            <Sparkles size={28} className="animate-pulse" />
        )}
        {!isOpen && (
            <span className="absolute right-16 bg-white text-slate-800 text-xs font-bold px-3 py-1.5 rounded-lg shadow-md border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                Need help? Chat with me!
            </span>
        )}
      </button>
    </div>
  );
};