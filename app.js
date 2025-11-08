// app.js - COMPLETELY FIXED VERSION
// ========================================
// 🐙 KRAKEN MANAGEMENT INTERFACE — VINTAGE BUILD
// ========================================

// Global state
let tasks = [];
let currentFilter = 'all';

// DOM Elements
const taskInput = document.getElementById('task-input');
const addTaskForm = document.getElementById('add-task-form');
const taskList = document.getElementById('task-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const taskCount = document.getElementById('count-text');

// ========================================
// STORAGE FUNCTIONS
// ========================================

function saveTasks() {
    try {
        localStorage.setItem('todoTasks', JSON.stringify(tasks));
    } catch (error) {
        console.error('⚠️ storage hiccup:', error);
    }
}

function loadTasks() {
    try {
        const storedTasks = localStorage.getItem('todoTasks');
        if (storedTasks) {
            tasks = JSON.parse(storedTasks);
        }
    } catch (error) {
        console.error('⚠️ retrieval glitch:', error);
        tasks = [];
    }
}

// ========================================
// TASK MANAGEMENT FUNCTIONS
// ========================================

function createTask(text) {
    return {
        id: Date.now() + Math.floor(Math.random() * 1000),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
}

function addTask(text) {
    if (!text || text.trim() === '') {
        return false;
    }
    
    const newTask = createTask(text);
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    updateTaskCount();
    return true;
}

function deleteTask(taskId) {
    // Convert to number for proper comparison
    tasks = tasks.filter(task => task.id !== taskId);
    saveTasks();
    renderTasks();
    updateTaskCount();
}

function toggleTask(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateTaskCount();
    }
}

// ========================================
// FILTERING FUNCTIONS
// ========================================

function getFilteredTasks() {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(task => !task.completed);
        case 'completed':
            return tasks.filter(task => task.completed);
        case 'all':
        default:
            return tasks;
    }
}

function setFilter(filter) {
    currentFilter = filter;
    
    // Update active state of filter buttons
    filterBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });
    
    renderTasks();
}

// ========================================
// RENDERING FUNCTIONS
// ========================================

function createTaskHTML(task) {
    return `
        <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
            <input 
                type="checkbox" 
                class="task-checkbox" 
                ${task.completed ? 'checked' : ''}
                data-id="${task.id}"
            >
            <span class="task-text">${escapeHTML(task.text)}</span>
            <button class="delete-btn" data-id="${task.id}">🗑 Delete</button>
        </li>
    `;
}

function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    if (filteredTasks.length === 0) {
        renderEmptyState();
    } else {
        taskList.innerHTML = filteredTasks
            .map(task => createTaskHTML(task))
            .join('');
    }
}

function renderEmptyState() {
    let message = '';
    let subtitle = '';
    
    switch (currentFilter) {
        case 'active':
            message = '🎉 No active tasks!';
            subtitle = 'All your tasks are completed.';
            break;
        case 'completed':
            message = '📝 No completed tasks yet';
            subtitle = 'Complete some tasks to see them here.';
            break;
        default:
            if (tasks.length === 0) {
                message = '📋 No tasks yet';
                subtitle = 'Add a task above to get started.';
            } else {
                message = '🎯 No tasks match this filter';
                subtitle = 'Try a different filter to see your tasks.';
            }
    }
    
    taskList.innerHTML = `
        <div class="empty-state">
            <p>${message}</p>
            <small>${subtitle}</small>
        </div>
    `;
}

function updateTaskCount() {
    const activeTasks = tasks.filter(task => !task.completed);
    const count = activeTasks.length;
    const taskWord = count === 1 ? 'task' : 'tasks';
    taskCount.textContent = `${count} ${taskWord} remaining`;
}

// ========================================
// EVENT HANDLING FUNCTIONS
// ========================================

function handleAddTask(e) {
    e.preventDefault();
    
    const text = taskInput.value;
    const success = addTask(text);
    
    if (success) {
        taskInput.value = '';
        taskInput.focus();
    }
}

function handleTaskListClick(e) {
    // Get the task ID from the clicked element
    const taskId = Number(e.target.dataset.id);
    
    if (!taskId) return;
    
    if (e.target.classList.contains('task-checkbox')) {
        toggleTask(taskId);
    } else if (e.target.classList.contains('delete-btn')) {
        deleteTask(taskId);
    }
}

function handleFilterClick(e) {
    if (e.target.classList.contains('filter-btn')) {
        const filter = e.target.dataset.filter;
        setFilter(filter);
    }
}

function bindEvents() {
    // Form submission
    addTaskForm.addEventListener('submit', handleAddTask);
    
    // Task list interactions
    taskList.addEventListener('click', handleTaskListClick);
    
    // Filter buttons - bind to each button
    filterBtns.forEach(btn => {
        btn.addEventListener('click', handleFilterClick);
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'n' && !e.ctrlKey && !e.metaKey && e.target !== taskInput) {
            e.preventDefault();
            taskInput.focus();
        }
    });
}

// ========================================
// INITIALIZATION
// ========================================

function initApp() {
    loadTasks();
    bindEvents();
    renderTasks();
    updateTaskCount();
    
    taskInput.focus();
    
    console.log('📝 App initialized with', tasks.length, 'tasks');
}

// Start the application
document.addEventListener('DOMContentLoaded', initApp);

// Potato confirmation
console.log('🥔 Potatoes are monitoring task management...');