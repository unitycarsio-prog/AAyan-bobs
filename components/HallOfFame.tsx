import React from 'react';
import { HALL_OF_FAME } from '../constants';

export default function HallOfFame() {
  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 scrollbar-hide">
      <h1 className="text-4xl md:text-6xl font-black text-center mb-12 text-yellow-500 slang-font drop-shadow-[0_0_10px_#eab308]">
        HALL OF SHAME
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {HALL_OF_FAME.map((item) => (
            <div key={item.id} className="bg-black border-2 border-yellow-600 p-4 rounded-xl transform hover:rotate-1 transition-transform">
                <div className="aspect-square w-full overflow-hidden rounded-lg mb-4 bg-gray-800 relative group">
                    <img 
                        src={item.url} 
                        alt={item.caption}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = "https://picsum.photos/400/400?grayscale";
                        }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                        <span className="text-yellow-400 font-bold">LEGENDARY ARTIFACT</span>
                    </div>
                </div>
                <h3 className="text-xl md:text-2xl text-center font-bold text-white slang-font">
                    {item.caption}
                </h3>
            </div>
        ))}
      </div>
      
      <div className="text-center mt-12 mb-20">
        <p className="text-gray-500 font-mono text-xs">WARNING: Viewing these images may decrease your IQ.</p>
      </div>
    </div>
  );
}