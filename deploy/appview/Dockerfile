FROM node:20-slim AS base
RUN npm install -g pnpm@10

WORKDIR /app

# Copy workspace root
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml ./
COPY services/appview/package.json services/appview/

RUN pnpm install --frozen-lockfile --filter @dreamlog/appview

COPY services/appview/ services/appview/

WORKDIR /app/services/appview
RUN npx tsc

FROM node:20-slim
RUN npm install -g pnpm@10

WORKDIR /app
COPY --from=base /app/package.json /app/pnpm-workspace.yaml /app/pnpm-lock.yaml ./
COPY --from=base /app/services/appview/package.json services/appview/
RUN pnpm install --frozen-lockfile --filter @dreamlog/appview --prod
COPY --from=base /app/services/appview/dist services/appview/dist/

WORKDIR /app/services/appview
EXPOSE 4000 4001

CMD ["node", "dist/index.js"]
