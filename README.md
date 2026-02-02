# Claude Chat Application

A web-based chat application powered by the Claude API, built with modern web technologies.

## Tech Stack

- **Vite** - Fast build tool and dev server
- **TypeScript** - Type-safe JavaScript
- **React 18** - UI framework
- **Material UI (MUI)** - Component library
- **Dexie.js** - IndexedDB wrapper for data persistence
- **ESLint** - Code linting

## Project Structure

```
src/
├── components/           # React UI components
│   ├── chat/            # Chat-related components
│   ├── sidebar/         # Sidebar components
│   ├── settings/        # Settings dialogs
│   └── common/          # Shared components
├── hooks/               # Custom React hooks
├── services/            # Business logic & API
│   ├── api/            # Claude API client
│   ├── storage/        # IndexedDB services (Dexie)
│   └── context/        # Context building for API
├── context/            # React Context providers
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
├── App.tsx             # Root component
├── main.tsx            # Entry point
└── theme.ts            # MUI theme configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The application will open at `http://localhost:3000`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features (Planned)

- ✅ Modern chat interface
- ✅ IndexedDB for conversation persistence
- ✅ Project instructions support
- ✅ Claude API integration
- ✅ Message context management
- ✅ File upload support
- ✅ Conversation history
- ✅ Settings management

## Configuration

The app requires a Claude API key to function. Configure it through the settings dialog (will be implemented).

## Development Guidelines

- All code must use **double quotes** (`"`)
- Follow **functional component** patterns with hooks
- Keep components **small and focused**
- Use **TypeScript strictly** - no `any` types
- Write **clean, self-documenting** code
- All file paths must be included as **first-line comments**

## License

MIT