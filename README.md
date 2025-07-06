# RaceTrack - Real-Time Race Management System

A  real-time race management system for Beachside Racetrack, built with React, Node.js, and Socket.IO. This system provides role-based access control, real-time lap tracking, race control, and public displays for a complete racing experience.

## 🏁 Features

### Core Functionality
- **Role-Based Access Control** with secure authentication
- **Real-Time Communication** via Socket.IO
- **Session Management** for multiple race sessions
- **Live Lap Tracking** with precise timing
- **Race Control** with flag management system
- **Public Displays** for spectators and drivers

### User Roles & Permissions

| Role | Access | Description |
|------|--------|-------------|
| **Safety Official** | Race Control, Leader Board, Race Flags | Controls race flags, starts/finishes races |
| **Receptionist** | Front Desk, Next Race | Manages driver registration and sessions |
| **Lap-line Observer** | Lap Tracker, Leader Board | Records lap times as cars cross finish line |
| **Public Display** | Leader Board, Next Race, Race Countdown, Race Flags | View-only access for spectators |
| **Admin** | All sections | Full system access including settings |

### Key Components

#### 1. **Front Desk** (`/front-desk`)
- Create and manage race sessions
- Add/remove/edit race drivers (max 8 per session)
- Auto-assign car numbers (1-8) or manual assignment
- Set current active session
- Real-time session updates

#### 2. **Race Control** (`/race-control`)
- **Flag Management System**:
  - 🟢 **Safe** (Green): Normal racing conditions
  - 🟡 **Hazard** (Yellow): Caution - drive slowly
  - 🔴 **Danger** (Red): Stop driving immediately
  - 🏁 **Finish** (Checkered): Race ended - proceed to pit lane
- Start and finish races with automatic timer
- Real-time race monitoring
- Session management

#### 3. **Lap Line Tracker** (`/lap-line-tracker`)
- Real-time lap recording with millisecond precision
- Individual driver lap tracking
- Session-based timing
- Visual feedback for lap recording
- Automatic session detection

#### 4. **Public Displays** (No authentication required)
- **Leader Board** (`/leader-board`): Real-time lap times and rankings
- **Next Race** (`/next-race`): Upcoming race information and driver assignments
- **Race Countdown** (`/race-countdown`): Race timer with fullscreen support
- **Race Flags** (`/race-flags`): Current flag status display

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

### Environment Variables Setup

**CRITICAL**: You must set the following environment variables before starting the server:

```bash
export RECEPTIONIST_KEY=8ded6076
export OBSERVER_KEY=662e0f6c
export SAFETY_KEY=a2d393bc
```

**Without these environment variables, the server will not start.**

### Installation

1. **Clone the repository**:
```bash
git clone https://gitea.kood.tech/glugo/racetrack
cd racetrack
```

2. **Install dependencies**:
```bash
# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

3. **Set environment variables** (see above)

4. **Start the servers**:
```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev
```

5. **Access the application**:
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:5001`

## 🐳 Docker Deployment

### Prerequisites
- **Docker** installed on your system
- **Docker Compose** installed
- At least **2GB** of available RAM

### Quick Start with Docker

1. **Clone and Navigate**:
```bash
git clone https://gitea.kood.tech/glugo/racetrack
cd racetrack
```

2. **Deploy with Docker Compose**:
```bash
# Build and start all services
docker-compose up --build -d

# Or use the deployment script
chmod +x deploy.sh
./deploy.sh
```

3. **Access the Application**:
   - **Frontend**: http://localhost (or your server IP)
   - **Backend API**: http://localhost:5001

### Access Keys for Docker Deployment
- **Front Desk**: `8ded6076`
- **Lap Tracker**: `662e0f6c`
- **Race Control**: `a2d393bc`

### Docker Commands

#### Start Services
```bash
docker-compose up -d
```

#### Stop Services
```bash
docker-compose down
```

#### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

#### Restart Services
```bash
docker-compose restart
```

#### Rebuild and Start
```bash
docker-compose up --build -d
```

### Docker Configuration

#### Environment Variables
You can customize the application by setting environment variables in `docker-compose.yml`:

```yaml
environment:
  - RECEPTIONIST_KEY=your_key_here
  - OBSERVER_KEY=your_key_here
  - SAFETY_KEY=your_key_here
```

#### Ports
- Frontend: Port 80 (HTTP)
- Backend: Port 5001 (API)

To change ports, modify the `ports` section in `docker-compose.yml`:

```yaml
ports:
  - "8080:80"  # Frontend on port 8080
  - "5002:5001"  # Backend on port 5002
```

### Deployment on Different Devices

#### Local Development
```bash
docker-compose up --build -d
```

#### Remote Server
1. Copy the project to your server
2. Run the deployment commands
3. Access via server IP: http://YOUR_SERVER_IP

#### Cloud Deployment
The same Docker setup works on:
- AWS EC2
- Google Cloud Compute Engine
- DigitalOcean Droplets
- Azure Virtual Machines
- Any VPS with Docker support

### Docker Troubleshooting

#### Check Container Status
```bash
docker-compose ps
```

#### View Container Logs
```bash
docker-compose logs backend
docker-compose logs frontend
```

#### Restart a Specific Service
```bash
docker-compose restart backend
docker-compose restart frontend
```

#### Clean Up
```bash
# Stop and remove containers
docker-compose down

# Remove images
docker-compose down --rmi all

# Remove volumes
docker-compose down -v
```

### Docker Architecture

- **Frontend**: React app served by Nginx
- **Backend**: Node.js Express server with Socket.IO
- **Network**: Docker bridge network for inter-service communication
- **Data**: Persistent volume for backend data storage

### Docker Security Notes

- Change default access keys in production
- Use HTTPS in production environments
- Consider using Docker secrets for sensitive data
- Regularly update Docker images

### Docker Performance

- Frontend is optimized with Nginx and gzip compression
- Backend uses Node.js with Socket.IO for real-time features
- Containers are lightweight and efficient

## 🌐 Exposing Your App with ngrok (Docker)

If you want to share your app with others or access it from outside your local network, you can use [ngrok](https://ngrok.com/) to expose the frontend.

### Prerequisites
- **ngrok** installed on your system
- **Docker** running with the application

### Quick Setup

1. **Install ngrok**
   Download from [ngrok.com](https://ngrok.com/download) and install.

2. **Start Docker**
   ```bash
   docker-compose up --build -d
   ```

3. **Expose the Frontend with ngrok**
   ```bash
   ngrok http 80
   ```
   - ngrok will give you a public HTTPS URL (e.g., `https://abc123.ngrok-free.app`)
   - Share this URL with anyone who needs to access your app

### How it Works
- All API requests from the frontend are automatically proxied to the backend by Nginx (see `nginx.conf`)
- You do **not** need to run ngrok on the backend port
- The frontend handles all routing and API communication

### Troubleshooting
- If you see a 502 error, make sure Docker is running and the frontend is healthy
- If you change code, you may need to rebuild Docker containers:
  ```bash
  docker-compose down
  docker-compose up --build -d
  ```

### Security Notes
- The ngrok URL is publicly accessible
- Consider using ngrok authentication for additional security
- Change default access keys in production environments

---

**That's it!** You only need to run `ngrok http 80` when using Docker with your current setup.

## 📖 User Guide

### For Receptionists

1. **Access the Front Desk**
   - Navigate to `http://localhost:5173/front-desk`
   - Enter your access key (RECEPTIONIST_KEY)

2. **Create a Race Session**
   - Click "Add Session" in the Sessions section
   - Enter session name, type (Practice/Qualifying/Race), and duration
   - Click "Add Session"

3. **Add Drivers**
   - Select a session as current
   - Enter driver name in the Drivers section
   - Click "Add Driver"
   - Drivers are automatically assigned car numbers (1-8)

4. **Manage Sessions**
   - Use "Set Current" to make a session active
   - Edit session details or delete sessions as needed
   - Monitor session status in real-time

### For Safety Officials

1. **Access Race Control**
   - Navigate to `http://localhost:5173/race-control`
   - Enter your access key (SAFETY_KEY)

2. **Start a Race**
   - Ensure the flag is set to "Safe" (green)
   - Click "Start Race" button
   - The race timer begins (10 minutes in production, 1 minute in development)

3. **Control Race Modes**
   - Use flag buttons to change race conditions:
     - **Safe**: Green flag - normal racing
     - **Hazard**: Yellow flag - drive slowly
     - **Danger**: Red flag - stop driving
     - **Finish**: Checkered flag - proceed to pit lane

4. **Finish a Race**
   - Click "Finish Race" button
   - Flag changes to checkered
   - Session is automatically removed after 1 second

### For Lap-line Observers

1. **Access Lap Tracker**
   - Navigate to `http://localhost:5173/lap-line-tracker`
   - Enter your access key (OBSERVER_KEY)

2. **Record Laps**
   - Large buttons show car numbers (1-8)
   - Click the button when the corresponding car crosses the lap line
   - Lap times are recorded in real-time with millisecond precision
   - Buttons are disabled when race is not active

### For Spectators and Race Drivers

**Public displays do not require access keys:**

1. **Leader Board** (`/leader-board`)
   - View real-time lap times and rankings
   - See fastest lap for each driver
   - Monitor race progress and time remaining
   - Fullscreen support for large displays

2. **Next Race** (`/next-race`)
   - View upcoming race information
   - See driver assignments and car numbers
   - Check when to proceed to paddock

3. **Race Countdown** (`/race-countdown`)
   - View race timer with countdown display
   - Full-screen countdown for optimal viewing
   - Real-time updates

4. **Race Flags** (`/race-flags`)
   - View current flag status
   - Full-screen flag display
   - Real-time flag updates

## 🔄 Race Session Workflow

1. **Setup** (Receptionist)
   - Create race session with name, type, and duration
   - Add drivers (auto-assigned car numbers 1-8)
   - Set session as current

2. **Preparation** (Safety Official)
   - Mark session as "Safe" (green flag)
   - Brief drivers on race conditions
   - Start race with timer

3. **Racing** (Lap-line Observer)
   - Record lap times as cars cross lap line
   - Monitor race progress in real-time
   - Track individual driver performance

4. **Finish** (Safety Official)
   - End race with checkered flag
   - Remove session from system
   - Prepare for next race

## 🛠 Technology Stack

### Frontend
- **React 18** - Modern UI framework
- **Vite 5** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful component library
- **Socket.IO Client** - Real-time communication
- **Zustand** - Lightweight state management
- **React Router** - Client-side routing

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **Socket.IO** - Real-time bidirectional communication
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Key Features
- **Real-time Communication**: Socket.IO for live updates
- **State Management**: Custom classes for backend, Zustand for frontend
- **Authentication**: Role-based access control with 500ms delay
- **Data Persistence**: JSON file storage for sessions
- **Responsive Design**: Mobile-friendly interface
- **Fullscreen Support**: Optimized for display screens

## 🔧 Development vs Production

| Feature | Development | Production |
|---------|-------------|------------|
| **Timer Duration** | 1 minute | 10 minutes |
| **Environment** | `NODE_ENV=development` | `NODE_ENV=production` |
| **CORS** | Allowed origins | Restricted origins |
| **Access Keys** | Environment variables | Environment variables |

## 🔒 Security Features

- **Role-based Access Control**: Different permissions for different user types
- **Server-side Validation**: All access keys validated on backend
- **500ms Authentication Delay**: Prevents brute force attacks
- **Environment Variable Protection**: Required keys must be set
- **CORS Configuration**: Proper origin restrictions
- **Input Validation**: All user inputs validated server-side

## 🐛 Known Issues & Recent Fixes

### Fixed Issues
- ✅ **Real-time Session Updates**: All components now receive live updates
- ✅ **Lap Timing Precision**: Millisecond-accurate lap recording
- ✅ **Flag Management**: Proper flag state synchronization
- ✅ **Session Management**: Improved session creation and deletion
- ✅ **Authentication Flow**: Streamlined login process
- ✅ **Error Handling**: Better error messages and recovery
- ✅ **ESLint Errors**: All critical linting errors resolved
- ✅ **Process References**: Fixed undefined process references in frontend
- ✅ **React Hooks**: Fixed conditional hook calls and missing dependencies
- ✅ **Unused Variables**: Removed all unused imports and variables
- ✅ **Code Quality**: Improved overall code cleanliness and maintainability

### Current Issues
- ⚠️ **Minor ESLint Warnings**: 2 non-critical warnings about fast refresh in UI components (does not affect functionality)

## 📁 Project Structure

```
racetrack/
├── backend/
│   ├── src/
│   │   ├── classes/
│   │   │   ├── RaceSession.js      # Race session management
│   │   │   ├── SaveState.js        # Data persistence
│   │   │   └── Timer.js            # Race timer functionality
│   │   ├── data/
│   │   │   └── sessions.json       # Session data storage
│   │   ├── routes/
│   │   │   └── auth.route.js       # Authentication endpoints
│   │   ├── index.js                # Main backend entry
│   │   └── server.js               # Socket.IO server setup
│   ├── Dockerfile                  # Backend container configuration
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                 # Reusable UI components
│   │   │   ├── Layout.jsx          # Main layout component
│   │   │   ├── ProtectedRoute.jsx  # Authentication wrapper
│   │   │   └── AccessKeyForm.jsx   # Login form
│   │   ├── pages/                  # Page components
│   │   ├── store/                  # State management
│   │   ├── utils/                  # Utility functions
│   │   └── config.js               # Configuration
│   ├── classes/
│   │   └── Stopper.js              # Lap timing functionality
│   ├── public/                     # Static assets
│   ├── Dockerfile                  # Frontend container configuration
│   ├── nginx.conf                  # Nginx configuration
│   └── package.json
├── docker-compose.yml              # Multi-container orchestration
├── deploy.sh                      # Deployment script
├── DOCKER_README.md               # Docker-specific documentation
└── README.md
```

## 🚀 Available Scripts

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint (all critical issues resolved)

### Backend
- `npm run dev` - Start development server
- `npm start` - Start production server

### Docker
- `docker-compose up -d` - Start all services
- `docker-compose down` - Stop all services
- `docker-compose up --build -d` - Rebuild and start services
- `./deploy.sh` - Deploy using the deployment script

## 🔧 Configuration

### Environment Variables
```bash
# Required for server startup
RECEPTIONIST_KEY=8ded6076
OBSERVER_KEY=662e0f6c
SAFETY_KEY=a2d393bc

# Optional
NODE_ENV=development|production
PORT=5001
HOST=0.0.0.0
```

**Note**: For Docker deployment, these environment variables are configured in the `docker-compose.yml` file and can be customized there.

### Frontend Configuration
- Server URL auto-detection based on environment
- Development: `http://localhost:5001`
- Production: Same origin as frontend

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful components
- [Tailwind CSS](https://tailwindcss.com/) for the styling system
- [Lucide Icons](https://lucide.dev/) for the icon set
- [Socket.IO](https://socket.io/) for real-time communication
- [Zustand](https://github.com/pmndrs/zustand) for state management

## 📞 Support

For support or questions, please contact us on discord or create an issue in the repository.

---

**Last Updated**: July 6, 2025
**Version**: 1.0.2
**Status**: Production Ready 