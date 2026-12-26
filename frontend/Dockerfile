FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# The named volume mounted here is shared with the frontend Nginx container.
RUN mkdir -p /run/frontend && chmod 0777 /run/frontend

CMD ["node", "frontend.js"]
