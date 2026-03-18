FROM node:20-alpine

# Necessário para instalar algumas dependências nativas, se houver
RUN apk add --no-cache bash

WORKDIR /app

# Copia apenas os arquivos de configuração de pacotes primeiro para cache
COPY package*.json ./

# Instala todas as dependências do projeto
RUN npm install

# Copia todos os arquivos do projeto
COPY . .

# Expõe as portas padrões do Expo (8081 = Metro Bundler / Web Server)
EXPOSE 8081

# Comando padrão de inicialização
CMD ["npx", "expo", "start", "--host", "lan"]