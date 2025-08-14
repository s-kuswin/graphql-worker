import { Env } from './types';
import { createServer } from './server';

interface ExecutionContext {
  waitUntil(promise: Promise<any>): void;
  passThroughOnException(): void;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    // 检查是否为 CORS 预检请求
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          'Access-Control-Max-Age': '86400',
        }
      });
    }

    // 检查是否配置了 API 密钥
    if (!env.DEEPSEEK_API_KEY) {
      return new Response(
        JSON.stringify({
          error: 'DEEPSEEK_API_KEY is not configured. Please set the secret using `wrangler secret put DEEPSEEK_API_KEY`'
        }),
        {
          status: 500,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          }
        }
      );
    }

    const handler = createServer(env);
    const response = await handler(request, env, ctx);
    
    // 添加 CORS 头到 GraphQL 响应
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    
    return response;
  }
};