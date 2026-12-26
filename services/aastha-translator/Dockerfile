FROM node:24-slim

WORKDIR /app
COPY services/aastha-translator/ /app/

ENV NODE_ENV=production
ENV AASTHA_TRANSLATOR_PORT=8787

EXPOSE 8787
CMD ["node", "server/index.mjs"]
