import { DeepSeekClient, DeepSeekMessage } from "./deepseek";
import { Message } from "./types";

// 简化的内存存储（实际使用时应替换为持久化存储）
let messageHistory: Message[] = [
  {
    id: '1',
    content: '你好！我是基于 DeepSeek 的 AI 助手，有什么我可以帮你的吗？',
    role: 'assistant',
    timestamp: new Date().toISOString(),
  }
];

export const resolvers = {
  Query: {
    health: () => 'OK'
  },
  Mutation: {
    sendMessage: async (_: unknown, args: { message: string }, env: any) => {
      const { message } = args;

      // 添加用户消息到历史记录
      const userMessage: Message = {
        id: Date.now().toString(),
        content: message,
        role: 'user',
        timestamp: new Date().toISOString(),
      };

      messageHistory.push(userMessage);

      try {
        console.log('Processing sendMessage request with message:', message);
        
        // 检查环境变量是否存在
        if (!env.DEEPSEEK_API_KEY) {
          console.error('DEEPSEEK_API_KEY is not configured');
          throw new Error('DEEPSEEK_API_KEY is not configured');
        }

        console.log('Environment variables:', {
          DEEPSEEK_API_KEY: env.DEEPSEEK_API_KEY ? '***' : undefined,
          DEEPSEEK_BASE_URL: env.DEEPSEEK_BASE_URL,
          DEEPSEEK_MODEL: env.DEEPSEEK_MODEL
        });

        // 初始化 DeepSeek 客户端
        const deepSeekClient = new DeepSeekClient(
          env.DEEPSEEK_API_KEY,
          env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
          env.DEEPSEEK_MODEL || 'deepseek-chat'
        );

        // 准备发送给 DeepSeek 的消息历史
        const deepSeekMessages: DeepSeekMessage[] = messageHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        }));

        console.log(`Sending ${deepSeekMessages.length} messages to DeepSeek API`);
        
        // 调用 DeepSeek API
        const aiResponse = await deepSeekClient.chat(deepSeekMessages);

        console.log('Received response from DeepSeek API');
        
        // 创建 AI 回复消息
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: aiResponse,
          role: 'assistant',
          timestamp: new Date().toISOString(),
        };

        messageHistory.push(aiMessage);
        return aiMessage;
      } catch (error: any) {
        // 错误处理
        console.error('Error in sendMessage resolver:', error);
        
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: `抱歉，我遇到了一些问题。请稍后再试 。错误: ${error.message || '未知错误'}`,
          role: 'assistant',
          timestamp: new Date().toISOString(),
        };

        messageHistory.push(errorMessage);
        return errorMessage;
      }
    }
  }
};

// 用于测试时重置对话历史
export function resetHistory() {
  messageHistory = [
    {
      id: '1',
      content: '你好！我是基于 DeepSeek 的 AI 助手，有什么我可以帮你的吗？',
      role: 'assistant',
      timestamp: new Date().toISOString(),
    }
  ];
}