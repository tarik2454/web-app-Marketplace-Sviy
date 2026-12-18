FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN HUSKY=0 npm ci

FROM dependencies AS build
COPY . .
ARG NEXT_PUBLIC_MEDIA_BASE_URL
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
ARG MARKETPLACE_PROXY_ORIGIN
ARG APP_ORIGIN
ARG SITE_INDEXABLE
ENV APP_ORIGIN=$APP_ORIGIN \
    SITE_INDEXABLE=$SITE_INDEXABLE \
    MARKETPLACE_PROXY_ORIGIN=$MARKETPLACE_PROXY_ORIGIN \
    NEXT_PUBLIC_MEDIA_BASE_URL=$NEXT_PUBLIC_MEDIA_BASE_URL \
    NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=$NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME \
    NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/api/health').then(({ ok }) => { if (!ok) process.exitCode = 1 }).catch(() => { process.exitCode = 1 })"
CMD ["node", "server.js"]
