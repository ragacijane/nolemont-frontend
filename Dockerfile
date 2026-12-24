FROM node:22.14.0-bookworm-slim AS builder

WORKDIR /app

ENV HUSKY=0

COPY package*.json ./
RUN npm ci

COPY . .

ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_URL
# Next.js stores the address for forwarding /api/v1 in the build.
ARG API_INTERNAL_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_URL=${NEXT_PUBLIC_URL}
ENV API_INTERNAL_URL=${API_INTERNAL_URL}

RUN npm run build

FROM node:22.14.0-bookworm-slim AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE ${PORT}

CMD ["node", "server.js"]
