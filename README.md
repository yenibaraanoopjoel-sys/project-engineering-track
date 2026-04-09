# FocusForge - Task Management & Productivity Application

FocusForge is a productivity application that helps users manage their daily tasks and stay focused. The app features task management, progress tracking, and productivity insights.

## Features
- Create and manage daily tasks
- Track task progress and completion status
- Monitor productivity metrics
- Motivational support through timely prompts

## Project Structure
```
focusforge/
  ├── backend/          # Node.js Express server
  ├── frontend/         # Vanilla JS frontend
  └── README.md
```

## Setup Instructions

### Backend Setup
```bash
cd backend
npm install
npm start
```
The server will run on `http://localhost:3000`

### Frontend Setup
Open `frontend/index.html` in your web browser.

## API Endpoints
- `POST /api/tasks` - Create a new task
- `GET /api/tasks` - Retrieve all tasks
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task
- `GET /api/stats` - Get productivity statistics

## Technologies Used
- **Backend:** Node.js, Express.js, CORS
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Data Storage:** In-memory (can be extended with database)

## Environment Variables
Create a `.env` file in the backend directory with:
```
PORT=3000
```

## License
MIT
