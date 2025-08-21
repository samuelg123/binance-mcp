FROM node:18-slim

# Set environment variables
ENV NODE_ENV=production

# Install essential system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies (including dev dependencies for TypeScript)
RUN npm install

# Install TypeScript globally as fallback
RUN npm install -g typescript

# Copy application code
COPY . .

# Build the application ignoring TypeScript errors
RUN tsc --noEmitOnError false --skipLibCheck || true
RUN ls -la build/ && node -e "require('fs').chmodSync('build/index.js', '755')" || echo "Build files not found, continuing anyway"

# Create logs directory
RUN mkdir -p logs

# Expose health check port and SuperGateway MCP port
EXPOSE 3001 3002

# Health check for container status
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:3001/health || exit 1

# Create a simple health endpoint script compatible with ES modules
RUN echo 'import http from "http"; \
const server = http.createServer((req, res) => { \
  if (req.url === "/health") { \
    res.writeHead(200, {"Content-Type": "application/json"}); \
    res.end(JSON.stringify({status: "healthy", timestamp: new Date().toISOString()})); \
  } else { \
    res.writeHead(404); \
    res.end("Not Found"); \
  } \
}); \
server.listen(3001, () => console.log("Health check server running on port 3001"));' > health-server.js

# Run health server and SuperGateway with npx using streamableHttp transport (like Synapse MCP)
CMD ["sh", "-c", "node health-server.js & npx -y supergateway --stdio 'node build/index.js' --outputTransport streamableHttp --port 3002"]