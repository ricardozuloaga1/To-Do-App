const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
const axios = require('axios');

const app = express();
const PORT = 3001;

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'your-openai-api-key-here'
});

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for todos (in a real app, you'd use a database)
let todos = [
  { id: 1, text: 'Learn React', completed: false, priority: 'medium', thumbnail: null, dueDate: '2024-10-25' },
  { id: 2, text: 'Build a todo app', completed: false, priority: 'high', thumbnail: null, dueDate: '2024-10-26' },
  { id: 3, text: 'Deploy to production', completed: false, priority: 'low', thumbnail: null, dueDate: '2024-10-27' }
];

let nextId = 4;

// Function to generate emoji-based fallback thumbnail
function generateEmojiThumbnail(todoText) {
  const emojiMap = {
    'react': '⚛️',
    'learn': '📚',
    'build': '🔨',
    'deploy': '🚀',
    'work': '💼',
    'study': '📖',
    'exercise': '🏃',
    'cook': '👨‍🍳',
    'clean': '🧹',
    'shop': '🛒',
    'meet': '🤝',
    'call': '📞',
    'email': '📧',
    'read': '📖',
    'write': '✍️',
    'code': '💻',
    'design': '🎨',
    'test': '🧪',
    'fix': '🔧',
    'review': '👀',
    'plan': '📋',
    'organize': '🗂️',
    'schedule': '📅',
    'remind': '⏰'
  };
  
  const lowerText = todoText.toLowerCase();
  for (const [keyword, emoji] of Object.entries(emojiMap)) {
    if (lowerText.includes(keyword)) {
      return emoji;
    }
  }
  
  // Default emoji based on priority or random
  const defaultEmojis = ['📝', '✅', '🎯', '⭐', '💡', '🔥', '🚀', '💪'];
  return defaultEmojis[Math.floor(Math.random() * defaultEmojis.length)];
}

// Function to generate and download image for a todo
async function generateTodoThumbnail(todoText) {
  try {
        const response = await openai.images.generate({
          model: "dall-e-3",
          prompt: `A simple, clean icon or illustration representing: ${todoText}. Minimalist style, suitable for a todo app thumbnail.`,
          size: "1024x1024",
          quality: "standard",
          n: 1,
        });
    
    // Download the image and convert to base64
    const imageResponse = await axios.get(response.data[0].url, {
      responseType: 'arraybuffer'
    });

    // Convert to base64 with compression
    const base64Image = Buffer.from(imageResponse.data).toString('base64');
    return `data:image/jpeg;base64,${base64Image}`;
  } catch (error) {
    console.error('Error generating image:', error);
    
    // Check for specific error types
    if (error.code === 'billing_hard_limit_reached') {
      console.error('OpenAI API billing limit reached. Using emoji fallback.');
      return generateEmojiThumbnail(todoText);
    } else if (error.code === 'insufficient_quota') {
      console.error('OpenAI API quota exceeded. Using emoji fallback.');
      return generateEmojiThumbnail(todoText);
    } else if (error.status === 401) {
      console.error('OpenAI API key is invalid or expired. Using emoji fallback.');
      return generateEmojiThumbnail(todoText);
    } else {
      console.error('Unknown error generating image:', error.message);
      console.error('Using emoji fallback.');
      return generateEmojiThumbnail(todoText);
    }
  }
}

// Routes
// GET /api/todos - Get all todos
app.get('/api/todos', (req, res) => {
  res.json(todos);
});

// POST /api/todos - Create a new todo
app.post('/api/todos', async (req, res) => {
  const { text, priority, dueDate } = req.body;
  
  if (!text || text.trim() === '') {
    return res.status(400).json({ error: 'Todo text is required' });
  }
  
  // Validate priority
  const validPriorities = ['low', 'medium', 'high'];
  const todoPriority = priority && validPriorities.includes(priority) ? priority : 'medium';
  
  // Validate and set due date
  const todoDueDate = dueDate || new Date().toISOString().split('T')[0];
  
  const newTodo = {
    id: nextId++,
    text: text.trim(),
    completed: false,
    priority: todoPriority,
    thumbnail: null,
    dueDate: todoDueDate
  };
  
  // Generate thumbnail for the todo
  try {
    const thumbnail = await generateTodoThumbnail(newTodo.text);
    newTodo.thumbnail = thumbnail;
  } catch (error) {
    console.error('Error generating thumbnail for todo:', error);
    // Don't fail the todo creation, just log the error
    newTodo.thumbnail = null;
    newTodo.thumbnailError = error.message;
  }
  
  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// PUT /api/todos/:id - Update a todo (toggle completion)
app.put('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const todoId = parseInt(id);
  
  const todo = todos.find(t => t.id === todoId);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  
  todo.completed = !todo.completed;
  res.json(todo);
});

// DELETE /api/todos/:id - Delete a todo
app.delete('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const todoId = parseInt(id);
  
  const todoIndex = todos.findIndex(t => t.id === todoId);
  if (todoIndex === -1) {
    return res.status(404).json({ error: 'Todo not found' });
  }
  
  const deletedTodo = todos.splice(todoIndex, 1)[0];
  res.json(deletedTodo);
});

// POST /api/todos/:id/generate-thumbnail - Generate thumbnail for existing todo
app.post('/api/todos/:id/generate-thumbnail', async (req, res) => {
  const { id } = req.params;
  const todoId = parseInt(id);

  const todo = todos.find(t => t.id === todoId);
  if (!todo) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  try {
    const thumbnail = await generateTodoThumbnail(todo.text);
    todo.thumbnail = thumbnail;
    delete todo.thumbnailError; // Clear any previous error
    res.json(todo);
  } catch (error) {
    console.error('Error generating thumbnail:', error);
    todo.thumbnailError = error.message;
    res.status(500).json({ 
      error: 'Failed to generate thumbnail',
      details: error.message,
      todo: todo
    });
  }
});

// POST /api/generate-header-image - Generate header image
app.post('/api/generate-header-image', async (req, res) => {
  try {
    const image = await generateTodoThumbnail('To do App');
    res.json({ image });
  } catch (error) {
    console.error('Error generating header image:', error);
    res.status(500).json({ error: 'Failed to generate header image' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
