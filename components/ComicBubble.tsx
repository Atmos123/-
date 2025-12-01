import React from 'react';
import { Message, Sender } from '../types';

interface ComicBubbleProps {
  message: Message;
}

const ComicBubble: React.FC<ComicBubbleProps> = ({ message }) => {
  const isBot = message.sender === Sender.BOT;
  const isNarrator = message.sender === Sender.NARRATOR;

  if (isNarrator) {
    return (
      <div className="flex justify-center my-4 animate-pop">
        <div className="bg-yellow-200 border-2 border-black border-dashed px-4 py-1 rounded-full text-xs font-bold text-yellow-900 tracking-widest uppercase transform -rotate-1 shadow-sm">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex w-full mb-6 ${isBot ? 'justify-start' : 'justify-end'} animate-pop group`}>
      {/* Avatar for Bot */}
      {isBot && (
        <div className="w-12 h-12 md:w-16 md:h-16 flex-shrink-0 mr-[-10px] z-10 relative">
          <div className="w-full h-full rounded-full bg-white border-4 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <img 
              src="https://api.dicebear.com/7.x/big-smile/svg?seed=MasterWang&backgroundColor=ffdfbf" 
              alt="Master Wang" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1 border-2 border-black rotate-12">
            Lv.99
          </div>
        </div>
      )}

      {/* Bubble */}
      <div 
        className={`
          relative max-w-[75%] md:max-w-[60%] p-4 md:p-6
          border-4 border-black
          ${isBot 
            ? 'bg-white rounded-tr-3xl rounded-bl-3xl rounded-br-3xl rounded-tl-sm ml-4' 
            : 'bg-black text-white rounded-tl-3xl rounded-bl-3xl rounded-br-sm rounded-tr-3xl mr-4'
          }
          shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)]
          hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,0.2)]
          transition-all duration-200 hover:-translate-y-1
        `}
      >
        {/* Decorative dots for comic feel */}
        {isBot && (
           <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-400 border border-black opacity-50"></div>
        )}
        
        <p className={`whitespace-pre-wrap leading-relaxed ${isBot ? 'font-comic text-lg text-gray-900' : 'font-body font-medium'}`}>
          {message.text}
        </p>

        {/* Timestamp / Meta */}
        <div className={`text-[10px] mt-2 opacity-60 font-mono text-right ${isBot ? 'text-gray-500' : 'text-gray-400'}`}>
           {message.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
        </div>
      </div>

       {/* Avatar for User */}
       {!isBot && (
        <div className="w-10 h-10 md:w-14 md:h-14 flex-shrink-0 ml-[-10px] z-10 relative mt-auto">
          <div className="w-full h-full rounded-full bg-blue-100 border-4 border-black overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
             <img 
              src="https://api.dicebear.com/7.x/micah/svg?seed=User&backgroundColor=b6e3f4" 
              alt="You" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ComicBubble;
