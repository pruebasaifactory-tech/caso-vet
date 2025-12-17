# Dockerfile para Frontend - BoviTrack con Vite
FROM node:18-alpine

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install && \
    npm cache clean --force

# Copiar archivos de configuración y código
COPY index.html ./
COPY vite.config.js ./
COPY src ./src
COPY public ./public

# Exponer puerto
EXPOSE 3000

# Variable de entorno
ENV NODE_ENV=development

# Comando por defecto (Vite dev server)
CMD ["npm", "run", "dev"]

