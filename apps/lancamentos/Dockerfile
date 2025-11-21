FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./
COPY nest-cli.json ./

COPY apps/lancamentos ./apps/lancamentos

# Instalar dependências (npm install funciona com ou sem lock file)
RUN npm install

RUN npm run build lancamentos

FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
# Copiar node_modules completo do builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/apps/lancamentos/main.js"]