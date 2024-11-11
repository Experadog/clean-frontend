FROM node:20-alpine

WORKDIR /app

COPY package.json ./

RUN npm install

COPY .next ./.next

CMD ["npm", "run", "dev"]