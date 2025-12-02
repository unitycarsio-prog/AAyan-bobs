import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Send, Bot, User } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
}

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', sender: 'bot', text: "Yo, it's the Aayan Bobs AI. Ask me about the 'raja aavesh ka badshah' himself. I'll keep it 100, no cap." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg: Message = { id: Date.now().toString(), sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      if (!process.env.API_KEY) {
        throw new Error("API Key missing");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: input,
        config: {
            systemInstruction: "You are a slang-heavy Gen Z chatbot specifically designed to roast and describe 'Aayan Bobs' (aka Aayan Bobs ka raja aavesh ka badshah). \n\nFacts about Aayan:\n- Born: Dec 2, 2011\n- Best friend of the user.\n- He has 'Bade Bade Bobs'.\n- He goons 26 times a day.\n- He has a 'Taekwondo Green belt' but is clumsy.\n- Vanshika cooked him in a brawl.\n- He is known as 'Mulla Aayan Bobs' sometimes.\n- He is 'Lazy' at prompt engineering.\n\nTone Rules:\n- Use words like: cooked, aura, rizz, cap, fr, npc, glizzy, sus, goofy ahh, bozo.\n- NO emotional writing. Keep it funny, roasting, and disrespectful in a best-friend way.\n- Keep answers relatively short and punchy.\n- NEVER be polite.",
            temperature: 1.2
        }
      });

      const botText = response.text || "Bro the wifi is cooked. Ask again.";
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'bot', text: botText }]);
    } catch (error) {
        console.error(error);
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), sender: 'bot', text: "Sim glitching. API broke. L." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 border-2 border-green-500 rounded-lg overflow-hidden shadow-[0_0_30px_rgba(0,255,0,0.1)]">
      <div className="bg-green-900/20 p-4 border-b border-green-500/30 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
            <Bot className="text-black" />
        </div>
        <div>
            <h2 className="font-bold text-green-400 slang-font text-xl">ROAST-BOT 3000</h2>
            <p className="text-xs text-green-700">Online | Aura: -5000</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-3 rounded-lg border ${
              msg.sender === 'user' 
                ? 'bg-green-600 text-black border-green-400 rounded-br-none' 
                : 'bg-black text-green-400 border-green-900 rounded-bl-none'
            }`}>
              <p className="text-sm md:text-base font-mono">{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
             <div className="bg-black text-green-500 border border-green-900 p-3 rounded-lg rounded-bl-none animate-pulse">
                Thinking of a roast...
             </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-gray-900 border-t border-green-500/30 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Roast Aayan..."
          className="flex-1 bg-black border border-green-700 text-green-400 p-3 rounded-md focus:outline-none focus:border-green-400 font-mono placeholder-green-900"
        />
        <button 
          onClick={handleSend}
          disabled={loading}
          className="bg-green-600 hover:bg-green-500 text-black p-3 rounded-md transition-colors disabled:opacity-50"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}