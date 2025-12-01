
import React, { useState, useEffect, useRef } from 'react';
import { Message, Sender } from './types';
import { initializeChat, sendMessageToGemini } from './services/geminiService';
import ComicBubble from './components/ComicBubble';
import { Send, Zap, Trash2, Volume2, VolumeX, Swords, RefreshCw } from 'lucide-react';

const INITIAL_MESSAGE: Message = {
  id: 'init-1',
  sender: Sender.BOT,
  text: '哟，少侠来了？今日江湖险恶，又有谁在阴阳怪气你？说出来，本座替你把他的逻辑按在地上摩擦。*(喝茶)*',
  timestamp: new Date(),
  mood: 'neutral'
};

const MAX_HP = 100;

export default function App() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Game State
  const [userHp, setUserHp] = useState(MAX_HP);
  const [bossHp, setBossHp] = useState(MAX_HP);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    initializeChat();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const triggerShake = () => {
    setShakeScreen(true);
    setTimeout(() => setShakeScreen(false), 500);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || gameOver) return;

    // 1. Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: Sender.USER,
      text: inputValue.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsThinking(true);
    
    // User deals damage to Boss Patience (random 5-15)
    const bossDmg = Math.floor(Math.random() * 10) + 5;
    setBossHp(prev => Math.max(0, prev - bossDmg));
    
    if(soundEnabled) playPopSound();

    // 2. Add Narrator "Fighting" text randomly
    const fightTexts = ["双方交手...", "大师正在蓄力...", "这一招很难接...", "防御姿态展开..."];
    const randomFightText = fightTexts[Math.floor(Math.random() * fightTexts.length)];
    
    setTimeout(() => {
       // Optional narrator logic could go here
    }, 300);

    try {
      // 3. Call API
      const responseText = await sendMessageToGemini(userMsg.text);

      // 4. Add Bot Message
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: Sender.BOT,
        text: responseText,
        timestamp: new Date(),
        mood: 'sarcastic'
      };

      setMessages(prev => [...prev, botMsg]);
      
      // Bot deals damage to User Dignity (Heavy damage! 15-30)
      const userDmg = Math.floor(Math.random() * 15) + 15;
      setUserHp(prev => {
        const newHp = Math.max(0, prev - userDmg);
        if (newHp === 0) {
            setGameOver(true);
            setMessages(current => [...current, {
                id: 'game-over',
                sender: Sender.NARRATOR,
                text: '胜负已分！少侠的玻璃心碎了一地...',
                timestamp: new Date()
            }]);
        }
        return newHp;
      });

      if(soundEnabled) playWhooshSound();
      triggerShake();

    } catch (error) {
      console.error("Failed to send", error);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearHistory = () => {
     if(window.confirm("确定要重置江湖恩怨吗？（血条也将重置）")) {
         setMessages([INITIAL_MESSAGE]);
         setUserHp(MAX_HP);
         setBossHp(MAX_HP);
         setGameOver(false);
     }
  };

  // Simple Audio Context Mock for "Pop" sounds
  const playPopSound = () => {
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2578/2578-preview.mp3');
        audio.volume = 0.2;
        audio.play().catch(e => console.log('Audio play blocked', e));
      } catch(e) {}
  };
    
  const playWhooshSound = () => {
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/1363/1363-preview.mp3'); // short whoosh
        audio.volume = 0.2;
        audio.play().catch(e => console.log('Audio play blocked', e));
      } catch(e) {}
  };

  return (
    <div className={`flex flex-col h-full max-w-4xl mx-auto bg-white/90 shadow-2xl md:my-4 md:rounded-3xl border-x-4 border-black md:border-y-4 overflow-hidden relative font-comic ${shakeScreen ? 'animate-shake' : ''}`}>
      
      {/* Header / Top Bar */}
      <header className="bg-[#FFD93D] border-b-4 border-black p-4 z-20 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 bg-white rounded-full border-2 border-black overflow-hidden">
                  <img src="https://api.dicebear.com/7.x/big-smile/svg?seed=MasterWang&backgroundColor=ffdfbf" alt="Avatar" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-[9px] px-1 font-bold border border-black rounded-sm">
                  ONLINE
              </div>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-black tracking-wider drop-shadow-sm">
                嘴强王者
              </h1>
              <p className="text-xs font-bold text-gray-700">阴阳怪气终结者</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="p-2 bg-white border-2 border-black rounded-lg hover:bg-gray-100 transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none"
              title={soundEnabled ? "静音" : "开启声音"}
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button 
              onClick={clearHistory}
              className="p-2 bg-red-400 text-white border-2 border-black rounded-lg hover:bg-red-500 transition-colors shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none"
              title="重置"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Health Bars (Battle UI) */}
        <div className="flex items-center justify-between gap-4 font-black text-xs uppercase tracking-wider">
           {/* User Health */}
           <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span>你的尊严</span>
                <span>{userHp}/{MAX_HP}</span>
              </div>
              <div className="h-4 bg-gray-800 border-2 border-black rounded-full overflow-hidden relative">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-500 ease-out" 
                    style={{width: `${(userHp/MAX_HP)*100}%`}}
                  ></div>
                  {/* Gloss effect */}
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-white opacity-20"></div>
              </div>
           </div>

           <div className="text-2xl animate-pulse">
             <Swords className="w-8 h-8" />
           </div>

           {/* Boss Health */}
           <div className="flex-1 text-right">
              <div className="flex justify-between mb-1">
                <span>{bossHp}/{MAX_HP}</span>
                <span>大师耐心</span>
              </div>
              <div className="h-4 bg-gray-800 border-2 border-black rounded-full overflow-hidden relative">
                  <div 
                    className="h-full bg-red-500 transition-all duration-500 ease-out float-right" 
                    style={{width: `${(bossHp/MAX_HP)*100}%`}}
                  ></div>
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-white opacity-20 pointer-events-none"></div>
              </div>
           </div>
        </div>
      </header>

      {/* Battle Area (Chat) */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-[#6EC1E4]/20 relative scrollbar-hide">
        {/* Background Patterns */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" 
             style={{backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '20px 20px'}}></div>

        <div className="space-y-2 relative z-10 pb-20">
          {messages.map((msg) => (
            <ComicBubble key={msg.id} message={msg} />
          ))}
          
          {isThinking && (
            <div className="flex justify-start w-full animate-pulse pl-12">
               <div className="bg-white border-4 border-black px-6 py-3 rounded-full rounded-tl-none ml-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">
                  <span className="font-black text-xl tracking-widest text-gray-500">
                    大师正在运气... <Zap className="inline w-5 h-5 text-yellow-500 fill-current animate-bounce" />
                  </span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Game Over Overlay */}
      {gameOver && (
          <div className="absolute inset-0 z-30 bg-black/80 flex flex-col items-center justify-center p-8 text-center animate-pop">
              <h2 className="text-6xl font-black text-red-500 mb-4 drop-shadow-[4px_4px_0_#fff]">K.O.</h2>
              <p className="text-white text-xl mb-8 font-comic">你的尊严值已耗尽，请回炉重造。</p>
              <button 
                onClick={clearHistory}
                className="px-8 py-4 bg-yellow-400 border-4 border-black text-2xl font-black rounded-xl hover:scale-110 transition-transform shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]"
              >
                复活再战
              </button>
          </div>
      )}

      {/* Input Area */}
      <footer className="bg-white border-t-4 border-black p-4 z-20">
        <div className="relative flex items-end gap-2 max-w-3xl mx-auto">
            {/* Input Wrapper */}
            <div className="flex-1 relative group">
                <textarea 
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={gameOver}
                    placeholder={gameOver ? "你已经阵亡了..." : "输入对方的阴阳怪气，看大师如何反击..."}
                    className="w-full bg-gray-50 border-4 border-black rounded-xl p-4 pr-12 text-lg focus:outline-none focus:ring-4 focus:ring-yellow-300 transition-all resize-none shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] font-medium font-body disabled:bg-gray-200"
                    rows={2}
                    style={{minHeight: '80px'}}
                />
                 <div className="absolute top-[-15px] left-4 bg-yellow-300 border-2 border-black px-2 py-0.5 text-xs font-bold transform -rotate-2 group-focus-within:rotate-0 transition-transform">
                    挑战书
                 </div>
            </div>

            {/* Send Button */}
            <button 
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isThinking || gameOver}
                className={`
                    h-[80px] w-[80px] flex items-center justify-center
                    border-4 border-black rounded-xl
                    bg-[#FF6B6B] text-white
                    shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]
                    hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]
                    active:translate-y-[2px] active:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]
                    transition-all
                    disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none
                `}
            >
                {isThinking ? (
                    <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                    <div className="flex flex-col items-center">
                        <span className="font-black text-sm uppercase">回怼</span>
                        <Send size={24} strokeWidth={3} />
                    </div>
                )}
            </button>
        </div>
        <div className="text-center mt-2 text-xs text-gray-400 font-bold opacity-50">
           按下 Enter 发送 • Shift + Enter 换行
        </div>
      </footer>
    </div>
  );
}
