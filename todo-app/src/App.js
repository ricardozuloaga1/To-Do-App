import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';
import './App.css';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [created, setCreated] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedTodos, setExpandedTodos] = useState(new Set()); // Track expanded todos
  const [descriptions, setDescriptions] = useState({}); // Store todo descriptions
  const [hoveredTodo, setHoveredTodo] = useState(null); // Track hovered todo for popup

  // Fetch todos from the server
  const fetchTodos = async () => {
    try {
      const response = await axios.get('http://localhost:3001/api/todos');
      setTodos(response.data);
    } catch (err) {
      setError('Failed to fetch todos');
    }
  };

  // Load todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  // Add a new todo
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newTodo.trim()) {
      setError('Please enter a todo item');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:3001/api/todos', {
        text: newTodo,
        priority: priority,
        dueDate: dueDate
      });
      setTodos([...todos, response.data]);
      setNewTodo('');
      setPriority('medium');
      setDueDate('');
      setCreated(true);
      
      // Hide success message after 3 seconds
      setTimeout(() => setCreated(false), 3000);
    } catch (err) {
      setError('Failed to create todo');
    } finally {
      setIsLoading(false);
    }
  };

  // Toggle todo completion
  const toggleTodo = async (id) => {
    try {
      const response = await axios.put(`http://localhost:3001/api/todos/${id}`);
      setTodos(todos.map(todo => 
        todo.id === id ? response.data : todo
      ));
    } catch (err) {
      setError('Failed to update todo');
    }
  };

  // Delete a todo
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`http://localhost:3001/api/todos/${id}`);
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      setError('Failed to delete todo');
    }
  };

  // Generate thumbnail for a todo
  const generateThumbnail = async (id) => {
    try {
      const response = await axios.post(`http://localhost:3001/api/todos/${id}/generate-thumbnail`);
      setTodos(todos.map(todo => 
        todo.id === id ? response.data : todo
      ));
    } catch (err) {
      console.error('Thumbnail generation error:', err.response?.data);
      const errorMessage = err.response?.data?.details || err.response?.data?.error || 'Failed to generate thumbnail';
      setError(`Thumbnail generation failed: ${errorMessage}`);
    }
  };

  // Scroll to specific todo
  const scrollToTodo = (todoId) => {
    const todoElement = document.getElementById(`todo-${todoId}`);
    if (todoElement) {
      todoElement.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
      // Add highlight effect
      todoElement.style.backgroundColor = '#fff3cd';
      setTimeout(() => {
        todoElement.style.backgroundColor = '';
      }, 2000);
    }
  };

  // Toggle todo expansion
  const toggleTodoExpansion = (todoId) => {
    console.log('Toggling expansion for todo:', todoId);
    const newExpanded = new Set(expandedTodos);
    if (newExpanded.has(todoId)) {
      newExpanded.delete(todoId);
    } else {
      newExpanded.add(todoId);
    }
    setExpandedTodos(newExpanded);
  };

  // Save description
  const saveDescription = (todoId, description) => {
    setDescriptions(prev => ({
      ...prev,
      [todoId]: description
    }));
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          {/* Header with logo only */}
          <div className="text-center mb-4">
            <img
              src="/logo.png"
              alt="Todo App Logo"
              className="header-image"
              onLoad={() => console.log('Header logo loaded')}
              onError={() => console.log('Header logo failed to load')}
            />
          </div>
          
          {/* Success Alert */}
          {created && (
            <div className="alert alert-success alert-dismissible fade show" role="alert">
              Todo created successfully!
              <button 
                type="button" 
                className="btn-close" 
                onClick={() => setCreated(false)}
              ></button>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <div className="alert alert-danger alert-dismissible fade show" role="alert">
              {error}
              <button 
                type="button" 
                className="btn-close" 
                onClick={() => setError('')}
              ></button>
            </div>
          )}

          {/* Add Todo Form */}
          <form onSubmit={handleSubmit} className="mb-4">
            <div className="row g-3">
              <div className="col-lg-6 col-md-5">
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Add a new todo..."
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="col-lg-2 col-md-3">
                <select
                  className="form-select form-select-lg"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  disabled={isLoading}
                >
                  <option value="low">🟢 Low Priority</option>
                  <option value="medium">🟡 Medium Priority</option>
                  <option value="high">🔴 High Priority</option>
                </select>
              </div>
              <div className="col-lg-2 col-md-3">
                <input
                  type="date"
                  className="form-control form-control-lg"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={isLoading}
                />
              </div>
              <div className="col-lg-2 col-md-1">
                <button 
                  className="btn btn-primary btn-lg w-100" 
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Generating...
                    </>
                  ) : (
                    'Add Todo'
                  )}
                </button>
              </div>
            </div>
          </form>

          {/* Todo List */}
          <div className="list-group">
            {todos.map(todo => (
              <div key={todo.id} id={`todo-${todo.id}`} className="list-group-item d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center flex-grow-1">
                  <input
                    className="form-check-input me-3"
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                    id={`todo-${todo.id}`}
                  />
                  {todo.thumbnail && (
                    todo.thumbnail.startsWith('data:image') ? (
                      <img 
                        src={todo.thumbnail} 
                        alt={todo.text}
                        className="todo-thumbnail me-4"
                        onLoad={() => console.log('Main image loaded for todo:', todo.id)}
                        onError={() => console.log('Main image failed to load for todo:', todo.id)}
                      />
                    ) : (
                      <span 
                        className="todo-emoji-thumbnail me-4"
                        title={todo.text}
                      >
                        {todo.thumbnail}
                      </span>
                    )
                  )}
                  <div
                    className={`form-check-label me-3 todo-description ${todo.completed ? 'text-decoration-line-through text-muted' : ''}`}
                    style={{ flexShrink: 0, cursor: 'pointer' }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleTodoExpansion(todo.id);
                    }}
                    title="Click to add description"
                  >
                    {todo.text} {expandedTodos.has(todo.id) ? '📝' : '✏️'}
                  </div>
                  {/* Expandable Description Section - moved here */}
                  {expandedTodos.has(todo.id) && (
                    <div className="mt-2 p-3 bg-light rounded description-container">
                      <div className="mb-2">
                        <label htmlFor={`description-${todo.id}`} className="form-label fw-bold">
                          Description:
                        </label>
                        <div className="d-flex gap-2">
                          <textarea
                            id={`description-${todo.id}`}
                            className="form-control description-textarea"
                            rows="3"
                            placeholder="Add a detailed description for this todo..."
                            value={descriptions[todo.id] || ''}
                            onChange={(e) => saveDescription(todo.id, e.target.value)}
                          />
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => deleteTodo(todo.id)}
                            title="Delete todo"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          Click the todo title again to collapse
                        </small>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => toggleTodoExpansion(todo.id)}
                        >
                          Collapse
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="d-flex gap-2 align-items-center">
                  <span className={`badge me-2 priority-${todo.priority}`}>
                    {todo.priority === 'low' && '🟢 Low'}
                    {todo.priority === 'medium' && '🟡 Medium'}
                    {todo.priority === 'high' && '🔴 High'}
                  </span>
                  {todo.dueDate && (
                    <span className="badge bg-secondary rounded-pill me-2">
                      📅 Due: {new Date(todo.dueDate).toLocaleDateString()}
                    </span>
                  )}
                  {!todo.thumbnail && (
                    <button
                      className="btn btn-outline-info btn-sm"
                      onClick={() => generateThumbnail(todo.id)}
                      title={todo.thumbnailError ? `Thumbnail error: ${todo.thumbnailError}` : "Generate thumbnail"}
                    >
                      {todo.thumbnailError ? '⚠️' : '🖼️'}
                    </button>
                  )}
                  <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {todos.length === 0 && (
            <div className="text-center text-muted mt-4">
              <p>No todos yet. Add one above!</p>
            </div>
          )}

          {/* Calendar View */}
          {todos.length > 0 && (
            <div className="mt-5">
              <h3 className="text-center mb-4">Calendar View</h3>
              <CalendarView todos={todos} scrollToTodo={scrollToTodo} setHoveredTodo={setHoveredTodo} />
            </div>
          )}
        </div>
      </div>

      {/* Hover Popup */}
      {hoveredTodo && (
        <div className="todo-hover-popup">
          <div className="todo-popup-content">
            <div className="todo-popup-header">
              <div className="d-flex align-items-center gap-3">
                {hoveredTodo.thumbnail && (
                  hoveredTodo.thumbnail.startsWith('data:image') ? (
                    <img
                      src={hoveredTodo.thumbnail}
                      alt={hoveredTodo.text}
                      className="todo-popup-thumbnail"
                    />
                  ) : (
                    <span className="todo-popup-emoji-thumbnail">
                      {hoveredTodo.thumbnail}
                    </span>
                  )
                )}
                <div>
                  <h5 className="mb-1">{hoveredTodo.text}</h5>
                  <div className="d-flex gap-2">
                    <span className={`badge priority-${hoveredTodo.priority}`}>
                      {hoveredTodo.priority === 'low' && '🟢 Low'}
                      {hoveredTodo.priority === 'medium' && '🟡 Medium'}
                      {hoveredTodo.priority === 'high' && '🔴 High'}
                    </span>
                    {hoveredTodo.dueDate && (
                      <span className="badge bg-secondary rounded-pill">
                        📅 Due: {new Date(hoveredTodo.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {descriptions[hoveredTodo.id] && (
              <div className="todo-popup-description">
                <h6 className="fw-bold mb-2">Description:</h6>
                <p className="mb-0">{descriptions[hoveredTodo.id]}</p>
              </div>
            )}
            <div className="todo-popup-footer">
              <small className="text-muted">Click to view full todo</small>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Calendar View Component
function CalendarView({ todos, scrollToTodo, setHoveredTodo }) {
  // Get current month and year
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  // Get first day of month and number of days
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();
  
  // Create array of days
  const days = [];
  
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day);
  }
  
  // Get todos for a specific date
  const getTodosForDate = (date) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
    return todos.filter(todo => todo.dueDate === dateStr);
  };
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  return (
    <div className="calendar-container">
      <div className="calendar-header text-center mb-3">
        <h4>{monthNames[currentMonth]} {currentYear}</h4>
      </div>
      
      <div className="calendar-grid">
        {/* Day headers */}
        <div className="calendar-row calendar-header-row">
          {dayNames.map(day => (
            <div key={day} className="calendar-day-header">
              {day}
            </div>
          ))}
        </div>
        
        {/* Calendar days */}
        {Array.from({ length: Math.ceil(days.length / 7) }, (_, weekIndex) => (
          <div key={weekIndex} className="calendar-row">
            {days.slice(weekIndex * 7, (weekIndex + 1) * 7).map((day, dayIndex) => (
              <div key={dayIndex} className="calendar-day">
                {day && (
                  <>
                    <div className="calendar-day-number">{day}</div>
                    <div className="calendar-day-todos">
                              {getTodosForDate(day).map(todo => (
                                <div
                                  key={todo.id}
                                  className="calendar-todo-item"
                                  onClick={() => scrollToTodo(todo.id)}
                                  onMouseEnter={() => setHoveredTodo(todo)}
                                  onMouseLeave={() => setHoveredTodo(null)}
                                  style={{ cursor: 'pointer' }}
                                >
                                  {todo.thumbnail && (
                                    todo.thumbnail.startsWith('data:image') ? (
                                      <img
                                        src={todo.thumbnail}
                                        alt={todo.text}
                                        className="calendar-todo-thumbnail"
                                        onLoad={() => console.log('Image loaded for todo:', todo.id)}
                                        onError={() => console.log('Image failed to load for todo:', todo.id)}
                                      />
                                    ) : (
                                      <span className="calendar-todo-emoji-thumbnail">
                                        {todo.thumbnail}
                                      </span>
                                    )
                                  )}
                                  <div className="calendar-todo-info">
                                    <span className={`calendar-todo-priority priority-${todo.priority}`}>
                                      {todo.priority === 'low' && '🟢 Low'}
                                      {todo.priority === 'medium' && '🟡 Medium'}
                                      {todo.priority === 'high' && '🔴 High'}
                                    </span>
                                    {todo.dueDate && (
                                      <span className="calendar-todo-due">
                                        📅 {new Date(todo.dueDate).toLocaleDateString()}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;