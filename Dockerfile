FROM node:20-alpine as builder

ENV NODE_ENV=development

COPY package.json package.json
COPY package-lock.json package-lock.json
RUN npm ci

COPY . .
RUN npm run build
RUN npm prune --production
RUN cp -r public/* dist/


FROM node:20-alpine

ENV NODE_ENV=production

WORKDIR /app

COPY --from=builder /docker ./docker
COPY --from=builder /config ./config
COPY --from=builder /package.json ./package.json
COPY --from=builder /node_modules ./node_modules
COPY --from=builder /migrations ./migrations
COPY --from=builder /dist ./dist

EXPOSE 3000

CMD ["/app/docker/entrypoint.sh"]
