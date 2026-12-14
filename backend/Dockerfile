FROM node:20-alpine

WORKDIR /app

# On copie d'abord package.json seul : Docker garde cette étape en cache
# tant que les dépendances ne changent pas, donc les rebuilds sont rapides.
COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3000
CMD ["npm", "start"]
