FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY . .

RUN mkdir -p logs

EXPOSE 4000

CMD ["sh", "-c", "npm run migrate && node src/config/seed.js; node src/app.js"]
