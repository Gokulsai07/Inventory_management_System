FROM node:18-alpine AS builder
WORKDIR /app

# Copy dependency files
COPY package*.json ./
RUN npm install

# Copy source files and build
COPY . .
RUN npm run build

# Use Nginx to serve the built frontend
FROM nginx:alpine
# Copy built assets from builder stage
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port (default for nginx is 80)
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
