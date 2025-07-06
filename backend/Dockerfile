# Use Node.js 18 Alpine for smaller image size
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including devDependencies for cross-env)
RUN npm ci

# Copy source code
COPY . .

# Create .env file with default values
RUN echo "RECEPTIONIST_KEY=8ded6076" > .env && \
    echo "OBSERVER_KEY=662e0f6c" >> .env && \
    echo "SAFETY_KEY=a2d393bc" >> .env && \
    echo "NODE_ENV=production" >> .env && \
    echo "PORT=5001" >> .env

# Expose port
EXPOSE 5001

# Start the application (simplified command)
CMD ["node", "src/server.js"] 