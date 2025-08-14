import { Env } from './types';
import { createServer } from './server';

interface ExecutionContext {
  waitUntil(promise: Promise<any>): void;
  passThroughOnException(): void;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    // 检查是否配置了 API 密钥
    if (!env.DEEPSEEK_API_KEY) {
      return new Response(
        JSON.stringify({
          error: 'DEEPSEEK_API_KEY is not configured. Please set the secret using `wrangler secret put DEEPSEEK_API_KEY`'
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );
    }

    const handler = createServer(env);
    return handler(request, env, ctx);
  }
};