FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./
COPY nest-cli.json ./

COPY apps/consolidado ./apps/consolidado

# Instalar dependências (npm install funciona com ou sem lock file)
RUN npm install

RUN npm run build consolidado

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
# Copiar node_modules completo do builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

EXPOSE 3001

CMD ["node", "dist/apps/consolidado/main.js"]