FROM node:22-alpine

RUN apk add --no-cache python3

WORKDIR /app

COPY package.json ./
COPY server.js ./

ENV SANDBOX_PORT=5002
ENV SANDBOX_HOST=0.0.0.0
EXPOSE 5002

CMD ["node", "server.js"]
