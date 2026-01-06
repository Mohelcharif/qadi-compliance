# Qadi Compliance - Backend API

Legal document review and compliance API for analyzing environmental claims and greenwashing using Claude AI.

## Features

- **Authentication**: JWT-based auth with access and refresh tokens
- **Document Management**: Upload, analyze, and manage legal documents (PDF, DOCX, TXT, PPTX)
- **Video Management**: Upload and analyze video content for compliance
- **AI Analysis**: Claude-powered analysis for greenwashing and FTC Green Guides compliance
- **Playbook System**: Customizable compliance rules and checkpoints
- **Comments & Feedback**: Collaborative review with comments and risk feedback

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **AI**: Anthropic Claude API
- **Authentication**: JWT
- **File Upload**: Multer
- **Security**: Helmet, CORS, Rate Limiting

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB 5+
- Anthropic API key

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```env
MONGODB_URI=mongodb://localhost:27017/qadi-compliance
ANTHROPIC_API_KEY=your-anthropic-api-key-here
JWT_SECRET=your-secret-key
```

### Database Setup

Seed the database with demo data:
```bash
npm run seed
```

This creates:
- Admin user: `admin@eudia.com` / `Admin123!`
- Demo user: `demo@eudia.com` / `Demo123!`
- FTC Green Guides playbook
- Sample documents with analysis

### Running the Server

**Development mode** (with hot reload):
```bash
npm run dev
```

**Production mode**:
```bash
npm run build
npm start
```

The API will be available at `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Documents
- `GET /api/documents` - List documents (with pagination, search, filters)
- `POST /api/documents` - Upload document
- `GET /api/documents/:id` - Get document
- `PUT /api/documents/:id` - Update document
- `DELETE /api/documents/:id` - Delete document
- `POST /api/documents/:id/analyze` - Trigger AI analysis
- `GET /api/documents/:id/analysis` - Get analysis results
- `POST /api/documents/:id/comments` - Add comment

### Videos
- `GET /api/videos` - List videos
- `POST /api/videos` - Upload video
- `GET /api/videos/:id` - Get video
- `DELETE /api/videos/:id` - Delete video
- `POST /api/videos/:id/analyze` - Trigger AI analysis
- `GET /api/videos/:id/analysis` - Get analysis results
- `POST /api/videos/:id/comments` - Add comment

### Playbooks
- `GET /api/playbooks` - List playbooks
- `POST /api/playbooks` - Create playbook (Admin/Reviewer only)
- `GET /api/playbooks/:id` - Get playbook
- `PUT /api/playbooks/:id` - Update playbook (Admin/Reviewer only)
- `DELETE /api/playbooks/:id` - Delete playbook (Admin only)

## Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── ai.ts         # AI client setup
│   │   ├── database.ts   # MongoDB connection
│   │   └── environment.ts # Environment variables
│   ├── controllers/      # Request handlers
│   │   ├── auth.controller.ts
│   │   ├── documents.controller.ts
│   │   ├── videos.controller.ts
│   │   └── playbooks.controller.ts
│   ├── middleware/       # Express middleware
│   │   ├── auth.middleware.ts
│   │   └── upload.middleware.ts
│   ├── models/           # Mongoose models
│   │   ├── User.model.ts
│   │   ├── Document.model.ts
│   │   ├── Video.model.ts
│   │   └── Playbook.model.ts
│   ├── routes/           # API routes
│   │   ├── auth.routes.ts
│   │   ├── documents.routes.ts
│   │   ├── videos.routes.ts
│   │   └── playbooks.routes.ts
│   ├── services/         # Business logic
│   │   ├── ai.service.ts
│   │   └── document.service.ts
│   ├── seeds/            # Database seeders
│   │   └── index.ts
│   ├── types/            # TypeScript types
│   │   └── index.ts
│   └── server.ts         # Express app setup
├── uploads/              # File uploads (gitignored)
├── .env.example          # Environment template
├── package.json
└── tsconfig.json
```

## Response Format

All API responses follow this format:

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

## Authentication

Protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

Access tokens expire in 15 minutes. Use the refresh token endpoint to get a new access token.

## File Uploads

Supported document types:
- PDF (`.pdf`)
- Word (`.docx`, `.doc`)
- PowerPoint (`.pptx`)
- Text (`.txt`)

Max file size: 50MB (configurable via `MAX_FILE_SIZE`)

## AI Analysis

The AI service uses Claude to analyze documents for:
- Greenwashing violations
- Environmental claim compliance
- FTC Green Guides adherence
- Suggested edits and recommendations

Analysis results include:
- Overall risk score (0-10)
- Compliance issues with severity levels
- Relevant case law citations
- Suggested edits with rationale
- Executive summary

## License

Proprietary - Eudia
