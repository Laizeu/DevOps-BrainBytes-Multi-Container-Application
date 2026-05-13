# -----------------------
# 1. Build stage
# -----------------------
    FROM node:20-alpine AS builder

    WORKDIR /app
    
    COPY package*.json ./
    RUN npm ci --legacy-peer-deps
    
    COPY . .

    ENV NEXT_PUBLIC_API_URL=http://localhost:5001

    RUN npm run build
    
    # -----------------------
    # 2. Production runner
    # -----------------------
    FROM node:20-alpine AS runner
    
    WORKDIR /app
    
    ENV NODE_ENV=production
    
    # copy standalone build output
    COPY --from=builder /app/.next/standalone ./
    
    # copy static assets
    COPY --from=builder /app/.next/static ./.next/static
    
    # copy public folder
    COPY --from=builder /app/public ./public
    
    EXPOSE 3000
    
    CMD ["node", "server.js"]