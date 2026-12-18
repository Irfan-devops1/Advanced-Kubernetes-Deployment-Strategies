
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY server.js ./

ARG APP_VERSION=1.0.0
ENV APP_VERSION=${APP_VERSION}
ENV PORT=3000

EXPOSE 3000

USER node

CMD ["node", "server.js"]
