# Problem Module Repository

Backend service for managing coding problems, test cases, and problem categories.

## Features
- Problem management with categories and difficulties
- Test case creation and management
- Problem search and filtering
- Problem statistics and analytics
- Support for multiple programming languages

## Tech Stack
- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- Validation and error handling

## Setup
```bash
# Clone repository
git clone https://github.com/Pooja-S-2006/problem-module.git

# Install dependencies
npm install

# Configure environment
cp .env.example .env

# Start development server
npm run dev
```

## API Endpoints
- `GET /api/problems` - List all problems
- `POST /api/problems` - Create new problem
- `GET /api/problems/:id` - Get specific problem
- `PUT /api/problems/:id` - Update problem
- `DELETE /api/problems/:id` - Delete problem
- `GET /api/problems/categories` - Get categories
- `GET /api/problems/difficulties` - Get difficulty levels

## Environment Variables
```env
PORT=3002
MONGODB_URI=mongodb://localhost:27017/problem-module
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

## Problem Schema
```javascript
{
  title: String,
  description: String,
  difficulty: String,
  category: String,
  constraints: String,
  examples: Array,
  testCases: Array,
  timeLimit: Number,
  memoryLimit: Number
}
```
