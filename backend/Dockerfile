FROM node:22-alpine

WORKDIR /app

# Install curl/wget for healthcheck
RUN apk add --no-cache wget

# Copy package files
COPY package*.json ./

# Install production dependencies
RUN npm install --omit=dev

# Copy application source
COPY src/ ./src/
COPY data/ ./data/

# Environment defaults
ENV PORT=5000
ENV NODE_ENV=production

# Expose backend port
EXPOSE 5000

# Persistent volume for JSON database
VOLUME ["/app/data"]

# Health check
HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --spider -q http://127.0.0.1:5000/api/health || exit 1

# Start server
CMD ["node", "src/index.js"]
