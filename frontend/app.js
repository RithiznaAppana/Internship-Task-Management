// app.js

// Base URL of your backend
const API_BASE = 'http://localhost:3000'; // same origin (http://localhost:3000), so empty is fine

// When page loads
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    loadTasks();

    const studentForm = document.getElementById('studentForm');
    const taskForm = document.getElementById('taskForm');

    studentForm.addEventListener('submit', handleStudentSubmit);
    taskForm.addEventListener('submit', handleTaskSubmit);
});

// --------- Load Students ---------
function loadStudents() {
    fetch(`${API_BASE}/api/students`)
        .then(response => response.json())
        .then(students => {
            populateStudentList(students);
            populateStudentDropdown(students);
        })
        .catch(error => {
            console.error('Error loading students:', error);
        });
}

function populateStudentList(students) {
    const studentList = document.getElementById('studentList');
    studentList.innerHTML = '';

    students.forEach(student => {
        const li = document.createElement('li');
        li.textContent = `${student.name} (${student.course || 'No course'})`;
        studentList.appendChild(li);
    });
}

function populateStudentDropdown(students) {
    const select = document.getElementById('taskStudent');
    // Keep the first option (Unassigned)
    select.innerHTML = '<option value="">-- Unassigned --</option>';

    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student._id;
        option.textContent = student.name;
        select.appendChild(option);
    });
}

// --------- Add Student ---------
function handleStudentSubmit(event) {
    event.preventDefault();

    const name = document.getElementById('studentName').value.trim();
    const email = document.getElementById('studentEmail').value.trim();
    const course = document.getElementById('studentCourse').value.trim();

    if (!name) {
        alert('Student name is required');
        return;
    }

    const body = { name, email, course };

    fetch(`${API_BASE}/api/students`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    })
        .then(response => response.json())
        .then(data => {
            alert('Student added successfully');
            // Clear form
            document.getElementById('studentForm').reset();
            // Reload students
            loadStudents();
        })
        .catch(error => {
            console.error('Error adding student:', error);
            alert('Error adding student');
        });
}

// --------- Load Tasks ---------
function loadTasks() {
    fetch(`${API_BASE}/api/tasks`)
        .then(response => response.json())
        .then(tasks => {
            populateTaskTable(tasks);
        })
        .catch(error => {
            console.error('Error loading tasks:', error);
        });
}

function populateTaskTable(tasks) {
    const tbody = document.getElementById('taskTableBody');
    tbody.innerHTML = '';

    tasks.forEach(task => {
        const tr = document.createElement('tr');

        // Title
        const titleTd = document.createElement('td');
        titleTd.textContent = task.title;
        tr.appendChild(titleTd);

        // Student
        const studentTd = document.createElement('td');
        studentTd.textContent = task.student_id ? task.student_id.name : "Unassigned";
        tr.appendChild(studentTd);

        // Due date
        const dateTd = document.createElement('td');
        dateTd.textContent = task.due_date ? task.due_date.substring(0, 10) : 'Not set';
        tr.appendChild(dateTd);

        // Status
        const statusTd = document.createElement('td');
        const span = document.createElement('span');
        span.classList.add('status-badge');
        if (task.status === 'Pending') {
            span.classList.add('status-pending');
        } else if (task.status === 'In Progress') {
            span.classList.add('status-in-progress');
        } else if (task.status === 'Completed') {
            span.classList.add('status-completed');
        }
        span.textContent = task.status;
        statusTd.appendChild(span);
        tr.appendChild(statusTd);

        // Change status buttons
        const changeTd = document.createElement('td');
        const actionsDiv = document.createElement('div');
        actionsDiv.classList.add('action-buttons');

        ['Pending', 'In Progress', 'Completed'].forEach(statusOption => {
            const btn = document.createElement('button');
            btn.textContent = statusOption.split(' ')[0]; // Pending/In/Completed
            btn.classList.add('small-btn');
            btn.addEventListener('click', () => {
                updateTaskStatus(task._id, statusOption);
            });
            actionsDiv.appendChild(btn);
        });

        changeTd.appendChild(actionsDiv);
        tr.appendChild(changeTd);

        // Delete button
        const deleteTd = document.createElement('td');
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Delete';
        deleteBtn.classList.add('small-btn');
        deleteBtn.addEventListener('click', () => {
            deleteTask(task._id);
        });
        deleteTd.appendChild(deleteBtn);
        tr.appendChild(deleteTd);

        tbody.appendChild(tr);
    });
}

// --------- Add Task ---------
function handleTaskSubmit(event) {
    event.preventDefault();

    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const due_date = document.getElementById('taskDueDate').value;
    const student_id = document.getElementById('taskStudent').value;
    const status = document.getElementById('taskStatus').value;

    if (!title) {
        alert('Task title is required');
        return;
    }

    const body = {
        title,
        description,
        due_date: due_date || null,
        student_id: student_id || null,
        status
    };

    fetch(`${API_BASE}/api/tasks`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    })
        .then(response => response.json())
        .then(data => {
            alert('Task added successfully');
            document.getElementById('taskForm').reset();
            loadTasks();
        })
        .catch(error => {
            console.error('Error adding task:', error);
            alert('Error adding task');
        });
}

// --------- Update Task Status ---------
function updateTaskStatus(taskId, newStatus) {
    fetch(`${API_BASE}/api/tasks/${taskId}/status`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
    })
        .then(response => response.json())
        .then(data => {
            loadTasks();
        })
        .catch(error => {
            console.error('Error updating status:', error);
        });
}

// --------- Delete Task ---------
function deleteTask(taskId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }

    fetch(`${API_BASE}/api/tasks/${taskId}`, {
        method: 'DELETE'
    })
        .then(response => response.json())
        .then(data => {
            loadTasks();
        })
        .catch(error => {
            console.error('Error deleting task:', error);
        });
}
