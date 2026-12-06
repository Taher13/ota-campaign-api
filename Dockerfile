FROM node:20.18.1-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY tsconfig.json ./
COPY src ./src
RUN npx tsc -p tsconfig.json --rootDir . --outDir dist src/*.ts --esModuleInterop --skipLibCheck --target ES2022 --module commonjs

FROM node:20.18.1-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY --from=build /app/dist ./dist
COPY var ./var
COPY config ./config
EXPOSE 8084
CMD ["node", "dist/src/server.js"]
