FROM node:24-bookworm-slim AS client
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
ARG VITE_SHARED=false
RUN VITE_SHARED=$VITE_SHARED npm run build

FROM nginx:alpine AS demo
COPY docker/default.conf /etc/nginx/conf.d/default.conf
COPY --from=client /app/client/build /usr/share/nginx/html

FROM node:24-bookworm-slim AS portal
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/civic ./civic
COPY --from=client /app/client/build /app/client/build
COPY --from=client /app/client/src /app/client/src
ENV BIND_HOST=0.0.0.0 PORT=5000
USER node
EXPOSE 5000
CMD ["node","civic/start.mjs"]
