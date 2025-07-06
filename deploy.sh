#!/bin/bash

echo "🚀 Deploying Racetrack Application with Docker..."

# Build and start the containers
echo "📦 Building and starting containers..."
docker-compose up --build -d

# Wait for containers to be ready
echo "⏳ Waiting for containers to be ready..."
sleep 10

# Check container status
echo "🔍 Checking container status..."
docker-compose ps

echo "✅ Deployment complete!"
echo ""
echo "🌐 Access your application:"
echo "   Frontend: http://localhost (or your server IP)"
echo "   Backend API: http://localhost:5001"
echo ""
echo "🔑 Access Keys:"
echo "   Front Desk: 8ded6076"
echo "   Lap Tracker: 662e0f6c"
echo "   Race Control: a2d393bc"
echo ""
echo "📋 Useful commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop: docker-compose down"
echo "   Restart: docker-compose restart" 