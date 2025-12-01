export enum Sender {
  USER = 'USER',
  BOT = 'BOT',
  NARRATOR = 'NARRATOR'
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  timestamp: Date;
  // Novel-style metadata
  mood?: 'neutral' | 'angry' | 'laughing' | 'sarcastic' | 'shocked';
  powerLevel?: number; // Just for fun visualization
}

export interface ChatState {
  messages: Message[];
  isThinking: boolean;
  userInput: string;
}
