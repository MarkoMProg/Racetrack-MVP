# Racetrack Application - Docker Deployment

This guide explains how to deploy the Racetrack application using Docker on any device.

## Prerequisites

- Docker installed on your system
- Docker Compose installed
- At least 2GB of available RAM

## Quick Start

### 1. Clone and Navigate
```bash
cd racetrack
```

### 2. Deploy with Docker Compose
```bash
# Build and start all services
docker-compose up --build -d

# Or use the deployment script
chmod +x deploy.sh
./deploy.sh
```

### 3. Access the Application
- **Frontend**: http://localhost (or your server IP)
- **Backend API**: http://localhost:5001

## Access Keys
- **Front Desk**: `8ded6076`
- **Lap Tracker**: `662e0f6c`
- **Race Control**: `a2d393bc`
- **Admin**: `admin123`
- **Display**: `display123`

## Docker Commands

### Start Services
```bash
docker-compose up -d
```

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Restart Services
```bash
docker-compose restart
```

### Rebuild and Start
```bash
docker-compose up --build -d
```

## Configuration

### Environment Variables
You can customize the application by setting environment variables in `docker-compose.yml`:

```yaml
environment:
  - RECEPTIONIST_KEY=your_key_here
  - OBSERVER_KEY=your_key_here
  - SAFETY_KEY=your_key_here
```

### Ports
- Frontend: Port 80 (HTTP)
- Backend: Port 5001 (API)

To change ports, modify the `ports` section in `docker-compose.yml`:

```yaml
ports:
  - "8080:80"  # Frontend on port 8080
  - "5002:5001"  # Backend on port 5002
```

## Deployment on Different Devices

### Local Development
```bash
docker-compose up --build -d
```

### Remote Server
1. Copy the project to your server
2. Run the deployment commands
3. Access via server IP: http://YOUR_SERVER_IP

### Cloud Deployment
The same Docker setup works on:
- AWS EC2
- Google Cloud Compute Engine
- DigitalOcean Droplets
- Azure Virtual Machines
- Any VPS with Docker support

## Troubleshooting

### Check Container Status
```bash
docker-compose ps
```

### View Container Logs
```bash
docker-compose logs backend
docker-compose logs frontend
```

### Restart a Specific Service
```bash
docker-compose restart backend
docker-compose restart frontend
```

### Clean Up
```bash
# Stop and remove containers
docker-compose down

# Remove images
docker-compose down --rmi all

# Remove volumes
docker-compose down -v
```

## Architecture

- **Frontend**: React app served by Nginx
- **Backend**: Node.js Express server with Socket.IO
- **Network**: Docker bridge network for inter-service communication
- **Data**: Persistent volume for backend data storage

## Security Notes

- Change default access keys in production
- Use HTTPS in production environments
- Consider using Docker secrets for sensitive data
- Regularly update Docker images

## Performance

- Frontend is optimized with Nginx and gzip compression
- Backend uses Node.js with Socket.IO for real-time features
- Containers are lightweight and efficient 