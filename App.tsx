import React, { useState } from 'react';
import { ViewState } from './types';
import Library from './components/Library';
import Chatbot from './components/Chatbot';
import FlappyBobs from './components/FlappyBobs';
import HallOfFame from './components/HallOfFame';
import { Home, BookOpen, MessageSquare, Gamepad2, Trophy, Terminal } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<ViewState>('landing');

  // Landing Page
  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background Grid Animation */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f200f_1px,transparent_1px),linear-gradient(to_bottom,#0f200f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none opacity-20"></div>
        
        <div className="z-10 text-center px-4">
          <h1 className="text-6xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-green-700 slang-font mb-4 animate-pulse">
            AAYAN BOBS
          </h1>
          <p className="text-green-500 font-mono text-xl md:text-2xl mb-12 tracking-widest">
            EST. 02.12.2011 // SYSTEM READY
          </p>
          
          <button 
            onClick={() => setView('dashboard')}
            className="group relative inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-black transition-all duration-200 bg-green-500 font-mono focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 hover:bg-green-400 clip-path-polygon"
            style={{ clipPath: 'polygon(10% 0, 100% 0%, 100% 90%, 90% 100%, 0% 100%, 0 10%)' }}
          >
            <span className="mr-2 text-2xl"><Terminal className="inline mb-1"/></span>
            ENTER THE SIMULATION
            <div className="absolute inset-0 -z-10 bg-green-600 translate-x-1 translate-y-1 transition-transform group-hover:translate-x-0 group-hover:translate-y-0" style={{ clipPath: 'polygon(10% 0, 100% 0%, 100% 90%, 90% 100%, 0% 100%, 0 10%)' }}></div>
          </button>
        </div>
      </div>
    );
  }

  // Dashboard / Navigation Header
  const renderContent = () => {
    switch(view) {
      case 'library': return <Library />;
      case 'chat': return <Chatbot />;
      case 'game': return <FlappyBobs />;
      case 'hall': return <HallOfFame />;
      default: return (
        <div className="h-full flex flex-col items-center justify-center space-y-8 p-4 overflow-y-auto">
             <h2 className="text-4xl text-white font-mono mb-8 text-center">SELECT MODULE</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl">
                <MenuCard 
                    title="THE ARCHIVES" 
                    icon={<BookOpen size={40} />} 
                    desc="Read the lore. Pure cringe." 
                    onClick={() => setView('library')} 
                />
                <MenuCard 
                    title="ROAST BOT" 
                    icon={<MessageSquare size={40} />} 
                    desc="AI powered slang generator." 
                    onClick={() => setView('chat')} 
                />
                <MenuCard 
                    title="FLAPPY BOBS" 
                    icon={<Gamepad2 size={40} />} 
                    desc="Jump, fart, die. Repeat." 
                    onClick={() => setView('game')} 
                />
                <MenuCard 
                    title="HALL OF SHAME" 
                    icon={<Trophy size={40} />} 
                    desc="Images that go hard (not)." 
                    onClick={() => setView('hall')} 
                />
             </div>
        </div>
      );
    }
  };

  return (
    <div className="h-screen bg-gray-950 flex flex-col text-green-500 font-mono">
        {/* Sticky Header */}
        <header className="h-16 border-b border-green-900 bg-black/90 backdrop-blur flex items-center justify-between px-6 z-50 sticky top-0 shrink-0">
            <div 
                className="flex items-center gap-2 cursor-pointer hover:text-green-300 transition-colors"
                onClick={() => setView('dashboard')}
            >
                <Home size={24} />
                <span className="font-bold hidden md:inline">SIMULATION_HUB</span>
            </div>
            <div className="text-xs md:text-sm text-gray-500">
                SUBJ: AAYAN_BOBS // STATUS: ONLINE
            </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-h-0 relative">
            <div className="flex-1 overflow-hidden relative">
                {renderContent()}
            </div>
            {/* Footer */}
            <footer className="bg-black border-t border-green-900 py-2 text-center text-[10px] md:text-xs text-green-800 font-mono z-10 shrink-0">
                SIMULATION_VERSION: v4.2.0 | DEVELOPED FOR AAYAN BOBS | NO REFUNDS
            </footer>
        </main>
    </div>
  );
}

const MenuCard = ({ title, icon, desc, onClick }: { title: string, icon: React.ReactNode, desc: string, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className="flex flex-col items-center justify-center p-8 border-2 border-green-800 bg-black/50 hover:bg-green-900/20 hover:border-green-400 transition-all group rounded-xl"
    >
        <div className="mb-4 text-green-600 group-hover:text-green-400 transition-colors group-hover:scale-110 duration-300">
            {icon}
        </div>
        <h3 className="text-2xl font-bold text-white mb-2 slang-font tracking-wider">{title}</h3>
        <p className="text-gray-400 text-sm font-mono">{desc}</p>
    </button>
);