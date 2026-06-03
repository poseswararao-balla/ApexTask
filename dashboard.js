// Session authorization check
const currentUser = localStorage.getItem("user");
if (!currentUser) {
    alert("Access Denied. Please Sign In.");
    window.location = "login.html";
}


async function addTask() {

    const task = {

        id: Date.now(),

        title: document.getElementById("title").value,

        description: document.getElementById("description").value,

        priority: document.getElementById("priority").value,

        dueDate: document.getElementById("dueDate").value,

        status: "Pending"

    };

    if (!task.title || !task.dueDate) {
        alert("Please enter a title and select a due date");
        return;
    }

    await fetch(
        "http://localhost:5000/tasks",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(task)
        }
    );

    alert("Task Added");

    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("dueDate").value = "";

    loadTasks();

}


async function loadTasks() {

    const response =
        await fetch(
            "http://localhost:5000/tasks"
        );

    const tasks =
        await response.json();

    const search =
        document.getElementById("search")
        ?.value
        ?.toLowerCase() || "";

    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(t => t.status === "Pending").length;
    const inProgressTasks = tasks.filter(t => t.status === "In Progress").length;
    const completedTasks = tasks.filter(t => t.status === "Completed").length;

    // Update individual stat values
    document.getElementById("totalTasksVal").innerText = totalTasks;
    document.getElementById("pendingTasksVal").innerText = pendingTasks;
    document.getElementById("inProgressTasksVal").innerText = inProgressTasks;
    document.getElementById("completedTasksVal").innerText = completedTasks;

    const taskList =
        document.getElementById("taskList");

    taskList.innerHTML = "";

    tasks
        .filter(task =>
            task.title
                .toLowerCase()
                .includes(search)
        )
        .forEach(task => {

            const [year, month, day] = task.dueDate.split("-").map(Number);
            const dueDate = new Date(year, month - 1, day);
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const diffTime =
                dueDate - today;

            const daysLeft =
                Math.round(
                    diffTime /
                    (1000 * 60 * 60 * 24)
                );

            let reminder = "";

            if (task.status !== "Completed") {
                if (daysLeft < 0) {
                    reminder =
                        `<div class="d-flex align-items-center gap-1 text-danger fw-bold mb-3 small">
                            <i data-lucide="alert-octagon" style="width: 16px; height: 16px;"></i> Overdue
                        </div>`;
                }
                else if (daysLeft <= 3) {
                    reminder =
                        `<div class="d-flex align-items-center gap-1 text-warning fw-bold mb-3 small">
                            <i data-lucide="alert-triangle" style="width: 16px; height: 16px;"></i> Due Soon
                        </div>`;
                }
            }

            let priorityClass = "badge-low";
            if (task.priority === "High") {
                priorityClass = "badge-high";
            } else if (task.priority === "Medium") {
                priorityClass = "badge-medium";
            }

            taskList.innerHTML += `

            <div class="col-md-6">

                <div class="glass-card task-card p-4">

                    <div class="d-flex justify-content-between align-items-start mb-3">
                        <h5 class="mb-0 font-weight-bold text-white">${task.title}</h5>
                        <span class="badge-priority ${priorityClass}">${task.priority}</span>
                    </div>

                    <p class="text-muted mb-4 small flex-grow-1">${task.description || 'No description provided.'}</p>

                    <div class="d-flex align-items-center gap-2 mb-3 text-muted small">
                        <i data-lucide="calendar" style="width: 16px; height: 16px;"></i>
                        <span>Due: ${task.dueDate}</span>
                    </div>

                    ${reminder}

                    <div class="task-card-footer border-top border-secondary border-opacity-10 pt-3">
                        <label class="form-label text-muted small mb-2 d-block">Status</label>
                        <select
                            class="form-select mb-3"
                            onchange="updateStatus(${task.id}, this.value)">

                            <option
                                value="Pending"
                                ${task.status === "Pending" ? "selected" : ""}>
                                Pending
                            </option>

                            <option
                                value="In Progress"
                                ${task.status === "In Progress" ? "selected" : ""}>
                                In Progress
                            </option>

                            <option
                                value="Completed"
                                ${task.status === "Completed" ? "selected" : ""}>
                                Completed
                            </option>

                        </select>

                        <div class="d-flex gap-2">

                            <button
                                class="btn btn-secondary-outline w-50 py-2 d-flex align-items-center justify-content-center gap-2"
                                onclick="editTask(${task.id})">
                                <i data-lucide="edit-3" style="width: 16px; height: 16px;"></i>
                                Edit
                            </button>

                            <button
                                class="btn btn-danger btn-sm w-50 py-2 d-flex align-items-center justify-content-center gap-2"
                                style="border-radius: 10px;"
                                onclick="deleteTask(${task.id})">
                                <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
                                Delete
                            </button>

                        </div>
                    </div>

                </div>

            </div>

            `;

        });

    // Render newly added Lucide icons
    lucide.createIcons();

}


async function updateStatus(id, status) {

    await fetch(
        `http://localhost:5000/tasks/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                status: status
            })
        }
    );

    loadTasks();

}


async function editTask(id) {

    const response = await fetch("http://localhost:5000/tasks");
    const tasks = await response.json();
    const task = tasks.find(t => t.id == id);
    if (!task) return;

    document.getElementById("editTaskId").value = task.id;
    document.getElementById("editTitle").value = task.title;
    document.getElementById("editDescription").value = task.description;
    document.getElementById("editPriority").value = task.priority;
    document.getElementById("editDueDate").value = task.dueDate;

    const editModal = new bootstrap.Modal(document.getElementById('editModal'));
    editModal.show();

}


async function saveTaskEdit() {

    const id = document.getElementById("editTaskId").value;
    const title = document.getElementById("editTitle").value;
    const description = document.getElementById("editDescription").value;
    const priority = document.getElementById("editPriority").value;
    const dueDate = document.getElementById("editDueDate").value;

    if (
        !title ||
        !dueDate
    ) {
        alert("Please fill in the title and due date");
        return;
    }

    await fetch(
        `http://localhost:5000/edit-task/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title,
                description,
                priority,
                dueDate
            })
        }
    );

    const modalElement = document.getElementById('editModal');
    const modalInstance = bootstrap.Modal.getInstance(modalElement);
    if (modalInstance) {
        modalInstance.hide();
    }

    loadTasks();

}


async function deleteTask(id) {

    await fetch(
        `http://localhost:5000/tasks/${id}`,
        {
            method: "DELETE"
        }
    );

    loadTasks();

}


function logout() {
    localStorage.removeItem("user");
    window.location = "index.html";
}


loadTasks();

// Real-time updates: poll the backend every 5 seconds to keep task data synced
setInterval(loadTasks, 5000);