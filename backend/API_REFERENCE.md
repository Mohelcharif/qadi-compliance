# Qadi Compliance API Reference

Base URL: `http://localhost:3001/api`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <access_token>
```

### POST /auth/register
Register a new user.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe",
  "organization": "Acme Corp"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "organization": "Acme Corp"
    },
    "accessToken": "eyJhbGc...",
    "refreshToken": "eyJhbGc..."
  },
  "message": "User registered successfully"
}
```

### POST /auth/login
Login user and receive tokens.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response:** Same as register

### POST /auth/refresh
Refresh access token using refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGc..."
  }
}
```

### GET /auth/me
Get current user information.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "...",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "user",
      "organization": "Acme Corp",
      "preferences": {
        "defaultPlaybook": "...",
        "emailNotifications": true,
        "theme": "light"
      }
    }
  }
}
```

## Documents

### GET /documents
List documents with pagination, search, and filters.

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `search` (text search)
- `status` (pending-upload | under-review | approved | rejected)
- `playbook` (playbook ID)
- `sortBy` (uploadedAt | name | status)
- `sortOrder` (asc | desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "documents": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

### POST /documents
Upload a new document.

**Content-Type:** `multipart/form-data`

**Form Data:**
- `file` (required) - Document file
- `playbookId` (required) - Playbook ID
- `name` (optional) - Custom name

**Response:**
```json
{
  "success": true,
  "data": {
    "document": {
      "_id": "...",
      "name": "Honda.docx",
      "fileType": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "fileSize": 245678,
      "pageCount": 3,
      "status": "pending-upload",
      "uploadedBy": {...},
      "playbook": {...}
    }
  },
  "message": "Document uploaded successfully"
}
```

### GET /documents/:id
Get a single document with full details.

**Response:**
```json
{
  "success": true,
  "data": {
    "document": {
      "_id": "...",
      "name": "Honda.docx",
      "extractedText": "...",
      "analysis": {
        "overallRiskScore": 8.5,
        "riskRationale": "...",
        "issues": [...],
        "caseLaw": [...],
        "suggestedEdits": [...],
        "keyFindings": [...],
        "executiveSummary": "..."
      },
      "comments": [...]
    }
  }
}
```

### PUT /documents/:id
Update document metadata.

**Request:**
```json
{
  "name": "Updated Name",
  "status": "approved",
  "metadata": {
    "tags": ["automotive", "marketing"],
    "category": "marketing",
    "confidentialityLevel": "internal"
  }
}
```

### DELETE /documents/:id
Soft delete a document.

**Response:**
```json
{
  "success": true,
  "message": "Document deleted successfully"
}
```

### POST /documents/:id/analyze
Trigger AI analysis on a document.

**Response:**
```json
{
  "success": true,
  "data": {
    "analysis": {
      "performedAt": "2024-01-15T10:30:00Z",
      "overallRiskScore": 8.5,
      "riskRationale": "This document contains multiple critical greenwashing issues...",
      "issues": [
        {
          "id": "...",
          "category": "greenwashing",
          "severity": "high",
          "description": "Unqualified claim...",
          "pageReferences": [1],
          "affectedClauses": ["100% eco-friendly materials"],
          "recommendation": "Remove unqualified claim...",
          "textSnippet": "100% eco-friendly materials"
        }
      ],
      "caseLaw": [
        {
          "caseName": "FTC v. Kohl's, Inc.",
          "citation": "FTC File No. 102-3093 (2013)",
          "relevance": "...",
          "impact": "..."
        }
      ],
      "suggestedEdits": [
        {
          "id": "...",
          "pageNumber": 1,
          "originalText": "most eco-friendly SUV",
          "suggestedText": "achieves 35 MPG combined",
          "rationale": "Replace vague claim with specific data",
          "priority": "critical"
        }
      ],
      "keyFindings": [
        "Multiple FTC Green Guides violations",
        "Unsubstantiated environmental claims"
      ],
      "executiveSummary": "This marketing document presents significant compliance risks..."
    }
  },
  "message": "Analysis completed successfully"
}
```

### GET /documents/:id/analysis
Get existing analysis results for a document.

### POST /documents/:id/comments
Add a comment to a document.

**Request:**
```json
{
  "text": "This needs revision before publication"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "comment": {
      "_id": "...",
      "userId": "...",
      "userEmail": "user@example.com",
      "text": "This needs revision before publication",
      "createdAt": "2024-01-15T10:30:00Z",
      "resolved": false
    }
  },
  "message": "Comment added successfully"
}
```

## Videos

Similar structure to documents with these endpoints:

### GET /videos
List videos with pagination and filters.

### POST /videos
Upload a new video.

**Form Data:**
- `file` (required)
- `playbookId` (required)
- `name` (optional)
- `duration` (optional) - Duration in seconds

### GET /videos/:id
Get video details.

### DELETE /videos/:id
Delete video.

### POST /videos/:id/analyze
Analyze video content.

**Request:**
```json
{
  "videoDescription": "Description of video content including text, imagery, and audio claims..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "analysis": {
      "complianceScore": 7.5,
      "issuesDetected": 3,
      "executiveSummary": "...",
      "issues": [
        {
          "id": "...",
          "timestamp": 45,
          "type": "text",
          "category": "greenwashing",
          "severity": "high",
          "description": "Unsubstantiated environmental claim",
          "rationale": "...",
          "content": "100% sustainable product"
        }
      ]
    }
  }
}
```

### GET /videos/:id/analysis
Get video analysis results.

### POST /videos/:id/comments
Add comment to video.

## Playbooks

### GET /playbooks
List all playbooks.

**Query Parameters:**
- `isActive` (true | false)
- `page` (default: 1)
- `limit` (default: 20)

**Response:**
```json
{
  "success": true,
  "data": {
    "playbooks": [
      {
        "_id": "...",
        "name": "FTC Green Guides & Environmental Claims",
        "version": "V1",
        "description": "Comprehensive playbook for reviewing environmental marketing claims...",
        "isActive": true,
        "rules": [...],
        "checkpoints": [...],
        "createdBy": {...}
      }
    ],
    "pagination": {...}
  }
}
```

### POST /playbooks
Create a new playbook (Admin/Reviewer only).

**Request:**
```json
{
  "name": "Custom Compliance Playbook",
  "version": "1.0",
  "description": "Custom rules for specific industry",
  "rules": [
    {
      "id": "RULE-001",
      "category": "environmental-claims",
      "title": "Carbon Neutrality Claims",
      "description": "Requirements for carbon neutral claims",
      "severity": "high",
      "mustInclude": ["verification", "offset details"],
      "mustNotInclude": ["unsubstantiated"],
      "aiInstruction": "Check for third-party verification..."
    }
  ],
  "checkpoints": [
    {
      "id": "CP-001",
      "name": "Legal Review",
      "description": "Legal team review required",
      "criteria": ["Legal approval obtained"],
      "automatable": false,
      "requiredForApproval": true
    }
  ],
  "reviewCriteria": {
    "autoApproveThreshold": 2.0,
    "requiresHumanReview": ["high-risk"]
  }
}
```

### GET /playbooks/:id
Get a single playbook with all rules and checkpoints.

### PUT /playbooks/:id
Update a playbook (Admin/Reviewer only).

### DELETE /playbooks/:id
Delete a playbook (Admin only).

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message"
  }
}
```

### Common Error Codes

- `UNAUTHORIZED` (401) - Missing or invalid authentication
- `FORBIDDEN` (403) - Insufficient permissions
- `NOT_FOUND` (404) - Resource not found
- `VALIDATION_ERROR` (400) - Invalid request data
- `DUPLICATE_ERROR` (409) - Resource already exists
- `RATE_LIMIT_EXCEEDED` (429) - Too many requests
- `INTERNAL_ERROR` (500) - Server error

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `429` - Too Many Requests
- `500` - Internal Server Error

## Rate Limiting

- **Limit:** 100 requests per 15 minutes per IP
- **Headers:**
  - `RateLimit-Limit` - Total requests allowed
  - `RateLimit-Remaining` - Requests remaining
  - `RateLimit-Reset` - Time when limit resets

## File Upload Limits

- **Max File Size:** 50MB (documents), 100MB (videos)
- **Allowed Document Types:** PDF, DOCX, DOC, TXT, PPTX
- **Allowed Video Types:** MP4, MOV, AVI, WebM
