FROM node:24-alpine

WORKDIR /app

# Les dépendances d'abord : Docker garde cette étape en cache tant que package*.json ne change pas.
COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3000
CMD ["npm", "start"]
