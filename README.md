# Bootstrap + React To-Do App

A full-stack to-do application built with React, Bootstrap, and Express.js.

## Features

- ✅ **Add new todos** - Bootstrap form with input validation
- ✅ **Delete todos** - Delete button with confirmation
- ✅ **Toggle completion** - Checkbox functionality to mark todos as completed/uncompleted
- ✅ **Success/Error alerts** - Bootstrap alerts for user feedback
- ✅ **Responsive design** - Mobile-friendly Bootstrap components

## Tech Stack

- **Frontend**: React, Bootstrap 5, Axios
- **Backend**: Express.js, CORS
- **Data Storage**: In-memory (for demo purposes)

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm

### Installation & Running

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm install
   npm start
   ```
   The server will run on `http://localhost:5000`

2. **Start the React Frontend** (in a new terminal):
   ```bash
   cd todo-app
   npm start
   ```
   The app will open in your browser at `http://localhost:3000`

## API Endpoints

- `GET /api/todos` - Get all todos
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/:id` - Toggle todo completion
- `DELETE /api/todos/:id` - Delete a todo

## Features Implemented

### 1. Bootstrap Form
- Clean, responsive form design
- Input validation
- Success/error feedback

### 2. Delete Functionality
- Delete button for each todo item
- Sends DELETE request to server
- Updates UI immediately

### 3. Checkbox Functionality
- Toggle todo completion status
- Visual feedback (strikethrough for completed items)
- Sends PUT request to server

### 4. Bootstrap Components Used
- Forms and form controls
- Buttons (primary, outline-danger)
- Alerts (success, danger)
- List groups
- Input groups
- Responsive grid system

## Testing

To test the application:

1. **Add a new todo**: Type in the input field and click "Add Todo"
2. **Toggle completion**: Click the checkbox next to any todo
3. **Delete a todo**: Click the "Delete" button next to any todo
4. **Error handling**: Try adding an empty todo to see error handling

The app includes proper error handling and success messages for all operations.

