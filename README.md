# RaceTrack - Race Management System

A comprehensive race management system built with React and Vite, designed to handle various aspects of race day operations.

## Features

### Core Functionality
- **Role-Based Access Control**
  - Admin: Full system access
  - Race Control: Race management and flag control
  - Front Desk: Driver registration and session management
  - Lap Tracker: Lap timing and recording
  - Display: Race information display

### Key Components
1. **Dashboard**
   - Quick access to all system features
   - Role-based navigation
   - Real-time status overview

2. **Race Control**
   - Flag management system
   - Race status control
   - Incident reporting
   - Real-time race monitoring

3. **Lap Line Tracker**
   - Real-time lap recording
   - Driver lap tracking
   - Session management
   - Lap time history

4. **Front Desk**
   - Driver registration
   - Session management
   - Access control
   - Race information

5. **Display**
   - Real-time leaderboard
   - Race information display
   - Lap timing information
   - Race status updates

6. **Next Race**
   - Upcoming race information
   - Weather forecast
   - Entry list management
   - Event schedule

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/racetrack.git
cd racetrack
```

2. Install dependencies:
```bash
cd frontend
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Access the application:
   - Open your browser and navigate to `http://localhost:5173`
   - Use the following access keys for testing:
     - Admin: `admin123`
     - Race Control: `race123`
     - Front Desk: `desk123`
     - Lap Tracker: `lap123`
     - Display: `display123`

## Project Structure

```
racetrack/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/           # Reusable UI components
│   │   │   ├── Layout.jsx    # Main layout component
│   │   │   └── ...
│   │   ├── pages/           # Page components
│   │   ├── store/           # State management
│   │   ├── utils/           # Utility functions
│   │   └── data/            # Mock data
│   ├── public/              # Static assets
│   └── index.html
└── README.md
```

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Key Technologies
- React 18
- Vite 5
- Tailwind CSS
- shadcn/ui
- Zustand (State Management)
- CSS Animations and Transitions

### Recent Updates
- Added role-based access control
- Implemented real-time lap tracking
- Added weather forecast integration
- Improved UI/UX with animations
- Added race control features
- Implemented session management
- Added display system
- Enhanced dashboard functionality

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for the beautiful components
- [Tailwind CSS](https://tailwindcss.com/) for the styling system
- [Lucide Icons](https://lucide.dev/) for the icon set 