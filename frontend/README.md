# Qadi Compliance - Frontend

A React-based legal document review compliance application built with Vite, TypeScript, and Tailwind CSS.

## Features

- **Document Management**: Upload, review, and manage legal documents
- **Compliance Analysis**: AI-powered risk detection with FTC citations
- **Video Review**: Marketing video compliance checking
- **Real-time Feedback**: Approve or reject compliance recommendations
- **Professional UI**: Clean, modern interface with Tailwind CSS

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **TanStack Query** - Server state management
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **date-fns** - Date formatting

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend API running on `http://localhost:3001`

### Installation

```bash
# Install dependencies
npm install
```

### Development

```bash
# Start development server on http://localhost:3000
npm run dev
```

### Build

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   ├── documents/       # Document-related components
│   ├── layout/          # Layout components
│   └── videos/          # Video-related components
├── pages/               # Page components
├── services/            # API service layer
├── store/               # State management
├── types/               # TypeScript type definitions
├── App.tsx              # Main app component with routing
├── main.tsx             # Application entry point
└── index.css            # Global styles
```

## Key Components

### Pages
- **Dashboard** - Main document list with search and filters
- **DocumentPage** - Document detail view with risk panel
- **VideoPage** - Video player with compliance issues
- **Login** - Authentication page

### Components
- **DocumentList** - Sortable table of documents
- **RiskCard** - Expandable risk detail cards
- **VideoIssueCard** - Video compliance issue cards
- **UploadModal** - Drag-and-drop file upload

## API Integration

The frontend connects to the backend API at `http://localhost:3001/api`. All requests include JWT authentication tokens stored in localStorage.

API endpoints:
- `/auth/login` - User authentication
- `/documents` - Document CRUD operations
- `/videos` - Video management
- `/playbooks` - Compliance playbooks
- `/risks` - Risk analysis results

## Styling

The application uses Tailwind CSS with a custom color palette:
- **Primary**: Deep blue (#2563eb)
- **Warning**: Amber (#f59e0b)
- **Success**: Green (#22c55e)
- **Danger**: Red (#ef4444)

Status badges:
- Under Review: Yellow
- Approved: Green
- Rejected: Red

## Authentication

Simple auth state management using localStorage and React hooks. Protected routes redirect to login if not authenticated.

## Future Enhancements

- Integrate react-pdf for document viewing
- Add video player (video.js or similar)
- Real-time updates with WebSockets
- Advanced search and filtering
- Export compliance reports
- Team collaboration features
