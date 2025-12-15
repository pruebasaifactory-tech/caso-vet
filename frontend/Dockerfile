# Dockerfile para Frontend - BoviTrack
FROM node:18-alpine

# Establecer directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias y forzar versiones compatibles de ajv
RUN npm install --legacy-peer-deps && \
    npm install ajv@6.12.6 --force && \
    npm install ajv-keywords@3.5.2 --force && \
    npm cache clean --force

# Copiar el código de la aplicación
COPY . .

# Crear usuario no-root para seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Cambiar permisos
RUN chown -R nodejs:nodejs /app

# Cambiar a usuario no-root
USER nodejs

# Exponer puerto
EXPOSE 3000

# Variable de entorno
ENV NODE_ENV=development

# Comando por defecto
CMD ["npm", "start"]

