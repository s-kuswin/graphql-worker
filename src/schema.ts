export const typeDefs = `#graphql
  type Message {
    id: ID!
    content: String!
    role: MessageRole!
    timestamp: String!
  }

  enum MessageRole {
    user
    assistant
  }

  type Mutation {
    sendMessage(message: String!): Message!
  }

  type Query {
    health: String!
  }
`;