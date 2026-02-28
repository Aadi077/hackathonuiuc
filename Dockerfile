FROM node:20-alpine

WORKDIR /app

COPY package*.json tsconfig.json ./
COPY src ./src
RUN npm ci && npm run build && npm prune --production

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "dist/server.js"]
