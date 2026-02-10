# Old Lady Path Game

A precision-based puzzle game built with Next.js, React, TypeScript, and Tailwind CSS. Draw a continuous path connecting an old lady to numbered points in ascending order without touching other points or crossing lines.

## 🎮 Game Features

- **Precision Drawing**: Use mouse or touch to draw paths on HTML5 Canvas
- **Collision Detection**: Real-time validation for line-to-circle and line-to-line intersections
- **Game Modes**: 
  - Untimed mode for relaxed gameplay
  - Timed mode with 30s, 60s, or 120s options
- **Customizable Difficulty**: Choose between 5-50 points
- **Modern UI**: Glassmorphism design with dark theme and smooth animations
- **Mobile Support**: Fully responsive with touch controls
- **SEO Optimized**: Proper meta tags and semantic HTML

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## 🎯 How to Play

1. **Select Settings**: Choose the number of points (5-50) and game mode
2. **Start Drawing**: Click/touch on the old lady to begin
3. **Connect Points**: Draw a continuous line to numbered points in order (1, 2, 3...)
4. **Avoid Failures**:
   - Don't touch any other point
   - Don't cross your own line
   - Stay within canvas boundaries
   - Connect points in the correct order

## 🏗️ Project Structure

```
├── app/
│   ├── layout.tsx       # Root layout with SEO metadata
│   ├── page.tsx         # Main game page with state management
│   └── globals.css      # Global styles with glassmorphism
├── components/
│   ├── StartScreen.tsx  # Pre-game settings screen
│   ├── GameCanvas.tsx   # Canvas drawing and validation
│   └── ResultModal.tsx # Success/fail result screen
├── lib/
│   └── gameLogic.ts     # Core game logic and collision detection
└── package.json
```

## 🛠️ Technologies

- **Next.js 14** (App Router) - Framework and routing
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **HTML5 Canvas** - Drawing system

## 📝 Game Rules

- Draw a single continuous line
- Must connect: Old Lady → Point 1 → Point 2 → ... → Final Point
- Instant fail if:
  - Line touches any other point
  - Line crosses itself
  - Line ends on wrong number
  - Drawing leaves canvas

## 🎨 Design Features

- Glassmorphism UI with backdrop blur
- Dark theme with soft contrast
- Smooth transitions and micro-animations
- Responsive layout for all screen sizes
- Accessible buttons and inputs

## 📱 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔧 Development

The game uses:
- Client-side rendering for interactivity
- Canvas API for drawing
- Real-time collision detection
- React hooks for state management

No backend or external APIs required - fully frontend-only!

