# syntax=docker/dockerfile:1

# Node runs the app (it needs `node:sqlite`); Bun only installs and builds, as everywhere else.
ARG NODE_VERSION=26.14.0
ARG BUN_VERSION=1.3.14

FROM oven/bun:${BUN_VERSION} AS bun

FROM node:${NODE_VERSION}-slim AS base
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app

FROM base AS build
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# Placeholders: SvelteKit validates the variables to build. They are read at runtime, never
# inlined, so the real ones are passed to the container.
RUN DISCORD_TOKEN=build DISCORD_CLIENT_ID=0 DISCORD_CLIENT_SECRET=build bun run build
# The slash command registration script, as plain JavaScript, so the image can run it with
# Node: `node build/register-commands.js`. Its dependencies are the runtime ones.
RUN bun build scripts/register-commands.ts --target=node --external discord.js --external zod \
	--outfile build/register-commands.js

FROM base AS production-deps
COPY package.json bun.lock ./
# No scripts: `prepare` needs the dev dependencies, which the app does not use at runtime.
RUN bun install --frozen-lockfile --production --ignore-scripts

FROM node:${NODE_VERSION}-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=build /app/build ./build
COPY package.json ./
# Mount a volume on /app/data to keep the database between containers.
RUN mkdir data && chown node:node data
USER node
EXPOSE 3000
CMD ["node", "build"]
