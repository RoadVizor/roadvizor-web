# Imagem base
FROM node:22-alpine

# Diretório de trabalho
WORKDIR /app

# Copia os arquivos de dependências
COPY package*.json ./

# Instala dependências de produção
RUN npm install --omit=dev

# Copia o restante da aplicação
COPY . .

# Compila o Tailwind CSS
RUN npx @tailwindcss/cli -i ./public/css/style.css -o ./public/css/output.css

# Configurações de ambiente
ENV NODE_ENV=production
ENV AMBIENTE_PROCESSO=producao
ENV APP_HOST=0.0.0.0
ENV APP_PORT=3333

# Expõe a porta da aplicação
EXPOSE 3333

# Inicializa a aplicação
CMD ["node", "app.js"]