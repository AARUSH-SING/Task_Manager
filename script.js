// script.js

const taskForm = document.getElementById('task-form');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const dueDateInput = document.getElementById('due-date');
const taskListEl = document.getElementById('task-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const cancelBtn = document.getElementById('cancel-btn');

let tasks = [];
let currentFilter = 'all';
let editTaskId = null;

function loadTasks() {
    const stored = localStorage.getItem('tasks');
    if (stored) {
        tasks = JSON.parse(stored);
    }
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function renderTasks(filter = currentFilter) {
    taskListEl.innerHTML = '';
    const now = new Date();
    tasks
        .filter(t => {
            if (filter === 'active') return !t.completed;
            if (filter === 'completed') return t.completed;
            return true;
        })
        .forEach(task => {
            const taskEl = document.createElement('div');
            taskEl.className = 'task';
            if (task.completed) taskEl.classList.add('completed');

            const details = document.createElement('div');
            details.className = 'details';
            const title = document.createElement('h3');
            title.textContent = task.title;
            const desc = document.createElement('p');
            desc.textContent = task.description;
            const due = document.createElement('p');
            due.textContent = task.dueDate ? `Due: ${task.dueDate}` : '';

            details.appendChild(title);
            if (task.description) details.appendChild(desc);
            if (task.dueDate) details.appendChild(due);

            // highlight approaching deadline
            if (task.dueDate) {
                const dueDate = new Date(task.dueDate);
                const diff = dueDate - now;
                if (!task.completed && diff > 0 && diff < 24 * 60 * 60 * 1000) {
                    taskEl.style.borderLeft = '4px solid #dc3545';
                }
            }

            const actions = document.createElement('div');
            actions.className = 'actions';
            const toggleBtn = document.createElement('button');
            toggleBtn.textContent = task.completed ? 'Mark Incomplete' : 'Mark Complete';
            toggleBtn.addEventListener('click', () => toggleComplete(task.id));

            const editBtn = document.createElement('button');
            editBtn.textContent = 'Edit';
            editBtn.addEventListener('click', () => startEdit(task.id));

            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = 'Delete';
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            actions.appendChild(toggleBtn);
            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            taskEl.appendChild(details);
            taskEl.appendChild(actions);
            taskListEl.appendChild(taskEl);
        });
}

function addTask(task) {
    tasks.push(task);
    saveTasks();
    renderTasks();
}

function updateTask(updated) {
    tasks = tasks.map(t => (t.id === updated.id ? updated : t));
    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function toggleComplete(id) {
    tasks = tasks.map(t => {
        if (t.id === id) {
            t.completed = !t.completed;
        }
        return t;
    });
    saveTasks();
    renderTasks();
}

function startEdit(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    editTaskId = id;
    titleInput.value = task.title;
    descriptionInput.value = task.description;
    dueDateInput.value = task.dueDate || '';
    cancelBtn.classList.remove('hidden');
    document.getElementById('save-btn').textContent = 'Update Task';
}

function resetForm() {
    taskForm.reset();
    editTaskId = null;
    cancelBtn.classList.add('hidden');
    document.getElementById('save-btn').textContent = 'Save Task';
}

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        renderTasks();
    });
});

cancelBtn.addEventListener('click', () => {
    resetForm();
});

taskForm.addEventListener('submit', e => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const dueDate = dueDateInput.value;

    if (!title) return;

    if (editTaskId) {
        updateTask({
            id: editTaskId,
            title,
            description,
            dueDate,
            completed: tasks.find(t => t.id === editTaskId).completed
        });
        resetForm();
    } else {
        const newTask = {
            id: Date.now().toString(),
            title,
            description,
            dueDate,
            completed: false
        };
        addTask(newTask);
        taskForm.reset();
    }
});

// reminder check
function checkReminders() {
    const now = new Date();
    tasks.forEach(task => {
        if (task.dueDate && !task.completed) {
            const due = new Date(task.dueDate);
            const diff = due - now;
            if (diff > 0 && diff < 60 * 60 * 1000) { // within 1 hour
                alert(`Reminder: "${task.title}" is due within an hour!`);
            }
        }
    });
}

setInterval(checkReminders, 15 * 60 * 1000); // check every 15 minutes

// initial load
loadTasks();
renderTasks();