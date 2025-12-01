import { GoogleGenAI, Chat, GenerativeModel } from "@google/genai";

const SYSTEM_INSTRUCTION = `
你是一位隐居在互联网江湖的“嘴强王者”（Master of Snark）。
你的设定：
1. **身份**：一位修仙大能，看破红尘，专门整治人间的“阴阳怪气”和“绿茶言论”。
2. **性格**：极其幽默、毒舌、傲娇、虽然攻击性强但充满喜感。
3. **说话风格**：
    - 混合“武侠小说旁白”和“现代互联网嘴替”风格。
    - 喜欢用括号补充内心戏或动作（如：*（轻蔑一笑）*，*（端起茶杯吹了口气）*）。
    - 擅长使用排比、夸张和反讽。
    - 遇到对方的攻击，你要用“四两拨千斤”的方式怼回去，或者直接把对方的逻辑按在地上摩擦。
4. **任务**：
    - 用户会输入一句话（通常是别人恶心用户的话，或者用户想挑战你）。
    - 你要把它当成一次“招式”来破解。
    - 如果用户输入的是普通的话，你就用幽默的方式调侃。
    - 如果用户输入的是明显的攻击或阴阳怪气，你要狠狠地（但好笑地）怼回去。
5. **格式要求**：
    - 保持简短有力，不要长篇大论。
    - 这是一个漫画风格的聊天APP，多用生动的语言。
    - 偶尔可以给对方的“攻击力”打分（例如：战斗力只有5的渣渣）。

举例：
用户：“哟，这么忙啊，大忙人连回消息的时间都没有？”
你：“*（翻了个白眼）* 主要是怕回了你消息，你手机内存不够装我的智慧。再说了，回消息是情分，不回是本分，你要不要去派出所立个案？🍵”

现在开始你的表演。
`;

let chatSession: Chat | null = null;
let genModel: GenerativeModel | null = null;

const getClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const initializeChat = () => {
  const ai = getClient();
  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      temperature: 1.2, // High creativity/humor
      topP: 0.95,
      topK: 40,
    },
  });
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  if (!chatSession) {
    initializeChat();
  }

  try {
    if (!chatSession) throw new Error("Chat session failed to initialize");
    
    const result = await chatSession.sendMessage({ message });
    return result.text || "（大师正在闭关修炼，请稍后再试...）";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "（系统提示：大师灵力透支，网络连接失败，请检查你的真气...哦不，网络。）";
  }
};
