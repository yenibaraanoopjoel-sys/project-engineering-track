const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// In-memory storage
let tasks = [];
let taskId = 1;
let focusSessions = [];

// Focus durations (in minutes) for different priority levels
const focusDurations = {
  high: 45,
  medium: 35,
  low: 25
};

// API Endpoints

// Create a new task
app.post('/api/tasks', (req, res) => {
  try {
    const { title, description, priority, timeEstimate } = req.body;

    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const task = {
      id: taskId++,
      title,
      description: description || '',
      priority: priority || 'medium',
      timeEstimate: timeEstimate || 30, // Default 30 minutes
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.push(task);
    res.status(201).json(task);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all tasks
app.get('/api/tasks', (req, res) => {
  try {
    res.json(tasks);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a task
app.put('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, priority, completed, timeEstimate } = req.body;

    const task = tasks.find(t => t.id === parseInt(id));
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority) task.priority = priority;
    if (completed !== undefined) task.completed = completed;
    if (timeEstimate) task.timeEstimate = timeEstimate;

    res.json(task);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a task
app.delete('/api/tasks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const index = tasks.findIndex(t => t.id === parseInt(id));

    if (index === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const deletedTask = tasks.splice(index, 1);
    res.json(deletedTask[0]);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// SMART FOCUS MODE: Get task recommendation and prepare focus session
app.post('/api/smart-focus/start', (req, res) => {
  try {
    // Find the best task to focus on
    const pendingTasks = tasks.filter(t => !t.completed);
    
    if (pendingTasks.length === 0) {
      return res.json({ 
        recommendation: null, 
        message: "🎉 Great job! All tasks are complete. Take a break!" 
      });
    }

    // Sort by priority and time created (oldest first)
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    const recommendedTask = pendingTasks.sort((a, b) => {
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      return priorityDiff !== 0 ? priorityDiff : new Date(a.createdAt) - new Date(b.createdAt);
    })[0];

    const focusDuration = focusDurations[recommendedTask.priority];
    const focusSession = {
      taskId: recommendedTask.id,
      taskTitle: recommendedTask.title,
      priority: recommendedTask.priority,
      focusDuration: focusDuration,
      startedAt: new Date().toISOString(),
      tip: getTipForPriority(recommendedTask.priority)
    };

    focusSessions.push(focusSession);

    res.json({
      recommendation: recommendedTask,
      focusSession: focusSession,
      message: `Focus on "${recommendedTask.title}" for ${focusDuration} minutes`
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get productivity insights and analysis
app.get('/api/productivity-coach', (req, res) => {
  try {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = tasks.filter(t => !t.completed);
    const highPriorityPending = pendingTasks.filter(t => t.priority === 'high').length;
    const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    
    // Generate coaching advice
    const advice = [];
    
    if (completionRate >= 80 && completionRate < 100) {
      advice.push("🌟 Excellent focus! You're completing tasks at a great pace.");
    } else if (completionRate >= 50 && completionRate < 80) {
      advice.push("💪 Good progress! Try to focus on completing high-priority tasks first.");
    } else if (completionRate < 50 && totalTasks > 0) {
      advice.push("📍 Let's focus: Break down your tasks into smaller chunks and tackle them one at a time.");
    }

    if (highPriorityPending > 0) {
      advice.push(`⚠️ You have ${highPriorityPending} high-priority task(s) waiting. Consider starting with those.`);
    } else if (pendingTasks.length > 0) {
      advice.push("✅ No high-priority tasks pending. Work through your medium-priority tasks.");
    }

    if (pendingTasks.length > 5) {
      advice.push("🎯 You have many tasks. Use Smart Focus to work on one task at a time.");
    }

    if (completedTasks > 0 && totalTasks > 0) {
      const avgTaskTime = Math.round(completedTasks > 0 ? 100 / completedTasks : 0);
      advice.push(`📈 Average completion rate: ${completionRate}%. Keep up the great work!`);
    }

    res.json({
      stats: {
        totalTasks,
        completedTasks,
        pendingTasks: pendingTasks.length,
        highPriorityPending,
        completionRate
      },
      coaching: {
        message: advice.length > 0 ? advice[0] : "Let's get started! Create your first task.",
        allAdvice: advice
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to get focus tips based on priority
function getTipForPriority(priority) {
  const tips = {
    high: "This is your most important task right now. Eliminate distractions and focus fully.",
    medium: "Give this task your full attention. You're making progress!",
    low: "Work at your own pace on this task. Excellent opportunity to build momentum."
  };
  return tips[priority] || tips.medium;
}

// MOTIVATION MODE: Get a random motivational quote (kept for backward compatibility)
app.get('/api/motivation', (req, res) => {
  try {
    const motivationalQuotes = [
      "You got this! Start with one task at a time.",
      "Progress over perfection. Keep going!",
      "Every task completed brings you closer to your goals.",
      "Focus on what you can control right now.",
      "Small steps lead to big achievements.",
      "You're doing better than you think.",
      "Believe in yourself and your capabilities.",
      "Break it down, one step at a time.",
      "Success is a series of small wins.",
      "You have the power to change your day."
    ];
    const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
    res.json({ quote: randomQuote });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get productivity statistics
app.get('/api/stats', (req, res) => {
  try {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
    const highPriorityTasks = tasks.filter(t => !t.completed && t.priority === 'high').length;

    res.json({
      totalTasks,
      completedTasks,
      completionRate,
      highPriorityTasks,
      pendingTasks: totalTasks - completedTasks
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`FocusForge server running on port ${PORT}`);
});
