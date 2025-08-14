// src/server.ts
import { ApolloServer } from '@apollo/server';
import { startServerAndCreateCloudflareWorkersHandler } from '@as-integrations/cloudflare-workers';
import { typeDefs } from './schema';
import { resolvers } from './resolvers';
import { Env } from './types';

export function createServer(env: Env) {
  // 每次都创建新的 Apollo Server 实例
  const server = new ApolloServer<Env>({
    typeDefs,
    resolvers,
    introspection: true,
  });

  // 创建 handler
  const handler = startServerAndCreateCloudflareWorkersHandler(server, {
    context: async () => env
  });

  return handler;
}