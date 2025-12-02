import React from 'react';
import { ARCHIVES, ABILITIES } from '../constants';
import { ArchiveEntry } from '../types';

const ArchiveCard: React.FC<{ entry: ArchiveEntry }> = ({ entry }) => (
  <div className="bg-gray-900 border border-green-800 p-5 rounded hover:border-green-400 transition-all hover:-translate-y-2 hover:shadow-[0_10px_20px_rgba(0,255,0,0.2)] group">
    <div className="flex justify-between items-start mb-3">
      <span className="bg-green-900 text-green-300 text-xs px-2 py-1 rounded font-mono">
        #{entry.tag}
      </span>
      <span className="text-gray-600 text-xs font-mono">ID: {entry.id.padStart(3, '0')}</span>
    </div>
    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-green-400 font-mono">
      {entry.title}
    </h3>
    <p className="text-gray-400 text-sm leading-relaxed font-mono">
      {entry.content}
    </p>
  </div>
);

export default function Library() {
  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 scrollbar-hide pb-20">
      <h1 className="text-4xl md:text-6xl font-black text-center mb-12 text-green-500 slang-font drop-shadow-[0_0_10px_#00ff00]">
        THE ARCHIVES
      </h1>

      {/* About Section */}
      <div className="mb-12 border-4 border-green-600 bg-black p-6 md:p-8 rounded-xl shadow-[10px_10px_0_#15803d]">
        <h2 className="text-3xl font-bold text-white mb-6 underline decoration-wavy decoration-green-500">
          ABOUT AAYAN BOBS (Subject #001)
        </h2>
        <div className="space-y-4">
            <p className="text-gray-300 text-lg">
                Subject Name: <span className="text-green-400 font-bold">Aayan Bobs ka Raja Aavesh ka Badshah</span><br/>
                Origin Date: <span className="text-green-400">Dec 2, 2011</span> (Doomsday)<br/>
                Status: <span className="text-red-500 font-bold">COOKED</span>
            </p>
            <p className="text-gray-400 italic border-l-4 border-green-500 pl-4 py-2">
                "Bro thinks he's the main character but acts like a background NPC with bad pathfinding."
            </p>
            
            <div className="mt-6">
                <h3 className="text-2xl text-green-400 font-bold mb-4 bg-green-900/30 inline-block px-2">SPECIAL ABILITIES:</h3>
                <ul className="space-y-3">
                    {ABILITIES.map((ability, idx) => (
                        <li key={idx} className="flex items-center text-lg md:text-xl text-white font-mono hover:text-green-300 transition-colors">
                            <span className="mr-3 text-2xl">🔥</span> {ability}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
      </div>

      {/* Grid of Archives */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ARCHIVES.map((entry) => (
          <ArchiveCard key={entry.id} entry={entry} />
        ))}
      </div>
    </div>
  );
}