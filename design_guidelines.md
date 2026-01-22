# Car Trip Tracker - iOS Design Guidelines

## Brand Identity

**Purpose**: Professional GPS trip logging for drivers requiring official documentation with dual signatures.

**Aesthetic Direction**: Utilitarian precision - clean dashboard aesthetic with high-contrast legibility. Think automotive instrument cluster meets legal document. Professional, trustworthy, no-nonsense.

**Memorable Element**: The distinctive 50/50 split signature screen creates an official, contract-like feel that establishes trust and legitimacy.

## Navigation Architecture

**Root Navigation**: Stack-only (linear recording flow)

**Screen Flow**:
1. **Main Tracking Screen** - Start/record trips
2. **Trip Summary & Signature Screen** - Review data and collect signatures
3. **Trip History** (accessed via header button) - View saved trips
4. **Trip Detail** (from history) - Review completed trip

## Screen-by-Screen Specifications

### 1. Main Tracking Screen
**Purpose**: Initiate and monitor active trip recording

**Layout**:
- Header: Default navigation, transparent background
  - Right button: "History" icon
- Main content: Non-scrollable full-screen view
- Safe area insets: top = headerHeight + 40, bottom = insets.bottom + 40

**Components**:
- Live GPS status indicator (small, top center below header)
- Large circular "START" button (centered when idle)
- During recording: Replace button with:
  - Trip duration timer (large, centered)
  - Distance counter below timer
  - Current status badge ("Recording" / "Paused - Vehicle Stopped")
  - Large rectangular "END TRIP" button (bottom, full width minus margins)
- Map view (when online): Fills screen behind UI elements with 20% opacity overlay
- Offline mode: Solid background gradient (dark gray to black)

**Empty State**: "Ready to Track" message with compass icon

### 2. Trip Summary & Signature Screen
**Purpose**: Display trip data and collect dual signatures

**Layout**:
- Header: Custom, non-transparent
  - Title: "Trip Summary"
  - Left button: None
  - Right button: None
- Main content: Non-scrollable, precisely divided layout
- Safe area insets: top = 0, bottom = insets.bottom

**Components**:
**Upper 50% - Trip Data Panel**:
- Grid layout (2 columns):
  - Start Date & Time | End Date & Time
  - Start Location | End Location
  - Duration (excluding pauses) | Distance (km)
- Light background, dark text, medium font weight

**Lower 50% - Signature Area**:
- Vertical divider creating two equal panels
- Left panel: "Driver Signature" label + canvas
- Right panel: "Co-Driver Signature" label + canvas
- Signature canvases have subtle border

**Bottom Action Bar** (appears after BOTH signatures):
- Two buttons side-by-side:
  - "Clear Signatures" (secondary style, left)
  - "Lock Trip" (primary style, right)

### 3. Trip History Screen
**Purpose**: Browse saved trips

**Layout**:
- Header: Default navigation
  - Title: "Trip History"
  - Left button: Back
- Main content: Scrollable list
- Safe area insets: top = Spacing.xl, bottom = insets.bottom + Spacing.xl

**Components**:
- List of trip cards, each showing:
  - Date (large)
  - Distance + Duration (secondary)
  - Route summary (start → end locations)
  - Tap to view detail

**Empty State**: "No Trips Recorded" with route icon

### 4. Trip Detail Screen
**Purpose**: Review completed trip with signatures

**Layout**: Identical to Trip Summary & Signature Screen but:
- Read-only (signatures display-only, no canvas)
- Header includes Share button (right)

## Color Palette

- **Primary**: #1A1A1A (Charcoal - professional, serious)
- **Accent**: #00C853 (Bright Green - "go" signal, active recording)
- **Surface**: #F5F5F5 (Light Gray - data panels)
- **Background**: #FFFFFF (White)
- **Text Primary**: #1A1A1A
- **Text Secondary**: #666666
- **Border**: #E0E0E0
- **Warning**: #FF6B00 (Orange - pause state)
- **Signature Canvas**: #FAFAFA with #CCCCCC border

## Typography

**Font**: SF Pro (iOS system font) - maximum legibility for dashboard data

**Type Scale**:
- Hero (Timer): 72pt, Bold
- Headline (Data Labels): 16pt, Semibold
- Body (Data Values): 20pt, Regular
- Secondary (Locations): 14pt, Regular
- Caption: 12pt, Regular

## Visual Design

- Buttons: Rounded corners (8px), solid fills, no shadows except floating END button
- END TRIP button: Subtle shadow (shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.10, shadowRadius: 2)
- Recording indicator: Pulsing animation on green accent
- Signature canvases: White background with 1px border
- Touchable feedback: 40% opacity on press

## Assets to Generate

1. **icon.png** - App icon: Stylized GPS route pin with checkmark
2. **splash-icon.png** - Launch icon: Same as app icon
3. **empty-history.png** - Empty state for Trip History: Simple road/path illustration in gray
4. **gps-searching.png** - GPS signal searching indicator: Radar-style illustration

**WHERE USED**:
- icon.png: Device home screen
- splash-icon.png: App launch screen
- empty-history.png: Trip History screen when no trips exist
- gps-searching.png: Main screen when GPS acquiring signal

## Key Interactions

- **Auto-pause logic**: No movement for 5 minutes = pause timer, show "Paused" badge
- **Signature validation**: Lock button disabled until BOTH signatures have strokes
- **Clear confirmation**: Alert dialog "Clear both signatures?" with Cancel/Clear options
- **Lock success**: Haptic feedback + brief success message before returning to main screen