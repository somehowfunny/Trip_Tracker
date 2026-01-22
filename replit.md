# Trip Tracker - Car Trip GPS Tracking App

## Overview
A professional GPS trip logging app for iPhone that tracks vehicle movements with timestamps, supports pause detection, and collects dual driver signatures for official documentation.

## Current State
MVP implementation with:
- GPS-based trip tracking with start/end timestamps
- Auto-pause detection (5 minutes of no movement)
- 50/50 split screen for trip summary and signatures
- Driver and co-driver signature capture
- Local storage using AsyncStorage
- Works offline (no map) and online (with map display)
- Trip history with locked trip records

## Project Architecture

### Frontend (client/)
- **Navigation**: Stack-only navigation (RootStackNavigator)
  - TrackingScreen: Main GPS tracking with Start/End controls
  - TripSummaryScreen: Trip data display + dual signature capture
  - TripHistoryScreen: List of saved locked trips
  - TripDetailScreen: View completed trip details

- **Components**:
  - SignatureCanvas: Touch-based signature capture using react-native-svg
  - TripDataGrid: 2-column grid showing trip statistics
  - GPSStatusIndicator: Real-time GPS status display
  - StartButton: Animated circular start button
  - EndTripButton: Red stop button for ending trips
  - TrackingDisplay: Timer and distance display during tracking
  - TripCard: Card component for trip list items

- **Storage**: AsyncStorage for local trip persistence
- **Location**: expo-location for GPS tracking
- **Maps**: react-native-maps v1.18.0 for route display

### Backend (server/)
- Express server for static landing page only
- No database required - all data stored locally on device

## Key Features
1. GPS tracking with real-time location updates
2. Automatic pause detection (no movement for 5 minutes)
3. Route polyline display on map (when online, native only)
4. Dual signature capture with SVG path storage
5. Trip locking with signature validation
6. Offline mode support (tracking works without map)
7. Clickable coordinates in Trip Details - opens Google Maps/Apple Maps

## User Preferences
- Professional, utilitarian design aesthetic
- Dark charcoal (#1A1A1A) with bright green (#00C853) accent
- Stack navigation (no tab bar)
- iOS-first design

## Recent Changes
- January 2026: Initial MVP implementation
  - Created GPS tracking functionality
  - Implemented signature canvas
  - Added trip history and details screens
  - Set up local storage with AsyncStorage
