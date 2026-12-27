
// =====================================================
// STUDENT PRODUCTIVITY DASHBOARD
// Complete JavaScript
// =====================================================


// ================= TASK MANAGER =================

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}


// Add new task
function addTask() {

    let input = document.getElementById("taskInput");
    let dateInput = document.getElementById("taskDate");
    let priorityInput = document.getElementById("taskPriority");

    if (!input || !dateInput || !priorityInput) return;

    let taskName = input.value.trim();
    let taskDate = dateInput.value;
    let priority = priorityInput.value;

    if (!taskName) {
        alert("Please enter an assignment!");
        return;
    }

    if (!taskDate) {
        alert("Please select a due date!");
        return;
    }

    tasks.push({
        name: taskName,
        date: taskDate,
        priority: priority,
        completed: false
    });

    saveTasks();

    addActivity("Added a new assignment: " + taskName, "📝");

    displayTasks();
    updateDashboardStats();
    displayUpcomingDeadlines();
    updateDailyProgress();
    displayCalendar();

    input.value = "";
    dateInput.value = "";
    priorityInput.value = "Medium";
}


// Display, search, filter and sort tasks
function displayTasks() {

    let taskList = document.getElementById("taskList");

    if (!taskList) return;

    taskList.innerHTML = "";

    let searchInput = document.getElementById("taskSearch");
    let priorityInput = document.getElementById("priorityFilter");
    let statusInput = document.getElementById("statusFilter");
    let sortInput = document.getElementById("sortTasks");

    let searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    let selectedPriority = priorityInput
        ? priorityInput.value
        : "All";

    let selectedStatus = statusInput
        ? statusInput.value
        : "All";

    let selectedSort = sortInput
        ? sortInput.value
        : "default";

    let filteredTasks = tasks
        .map((task, index) => ({ task, index }))
        .filter(({ task }) => {

            let matchesSearch = (task.name || "")
                .toLowerCase()
                .includes(searchText);

            let matchesPriority =
                selectedPriority === "All" ||
                (task.priority || "Medium") === selectedPriority;

            let matchesStatus =
                selectedStatus === "All" ||
                (selectedStatus === "Completed" && task.completed) ||
                (selectedStatus === "Pending" && !task.completed);

            return matchesSearch && matchesPriority && matchesStatus;
        });


    // Sorting
    if (selectedSort === "dateAsc") {

        filteredTasks.sort((a, b) =>
            (a.task.date || "9999-12-31")
                .localeCompare(b.task.date || "9999-12-31")
        );

    } else if (selectedSort === "dateDesc") {

        filteredTasks.sort((a, b) =>
            (b.task.date || "")
                .localeCompare(a.task.date || "")
        );

    } else if (selectedSort === "priority") {

        let priorityOrder = {
            High: 1,
            Medium: 2,
            Low: 3
        };

        filteredTasks.sort((a, b) =>
            (priorityOrder[a.task.priority || "Medium"] || 2) -
            (priorityOrder[b.task.priority || "Medium"] || 2)
        );

    } else if (selectedSort === "name") {

        filteredTasks.sort((a, b) =>
            (a.task.name || "").localeCompare(b.task.name || "")
        );
    }


    if (filteredTasks.length === 0) {

        taskList.textContent = "No matching assignments found.";

    } else {

        filteredTasks.forEach(({ task, index }) => {

            let div = document.createElement("div");
            div.className = "task-item";

            let details = document.createElement("div");

            let name = document.createElement("span");
            name.textContent = task.name;

            if (task.completed) {
                name.style.textDecoration = "line-through";
            }

            let date = document.createElement("p");
            date.textContent = "Due: " + (task.date || "No date");

            let priority = document.createElement("p");
            priority.textContent = "Priority: " + (task.priority || "Medium");

            details.appendChild(name);
            details.appendChild(date);
            details.appendChild(priority);

            // Edit button
            let editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.onclick = () => editTask(index);

            // Complete button
            let completeButton = document.createElement("button");
            completeButton.textContent = task.completed ? "Undo" : "Complete";
            completeButton.onclick = () => toggleTask(index);

            // Delete button
            let deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.onclick = () => deleteTask(index);

            div.appendChild(details);
            div.appendChild(editButton);
            div.appendChild(completeButton);
            div.appendChild(deleteButton);

            taskList.appendChild(div);
        });
    }

    updateAssignmentChart();
    displayDeadlineNotifications();
    updateNotificationCount();
}


// Edit assignment
function editTask(index) {

    if (index < 0 || index >= tasks.length) return;

    let task = tasks[index];

    let newName = prompt("Edit assignment name:", task.name);

    if (newName === null) return;

    newName = newName.trim();

    if (!newName) {
        alert("Assignment name cannot be empty!");
        return;
    }

    let newDate = prompt(
        "Enter due date (YYYY-MM-DD):",
        task.date || ""
    );

    if (newDate === null) return;

    let newPriority = prompt(
        "Enter priority (High, Medium, Low):",
        task.priority || "Medium"
    );

    if (newPriority === null) return;

    newPriority = newPriority.trim();

    if (!["High", "Medium", "Low"].includes(newPriority)) {
        alert("Priority must be High, Medium, or Low!");
        return;
    }

    tasks[index].name = newName;
    tasks[index].date = newDate;
    tasks[index].priority = newPriority;

    saveTasks();

    addActivity("Updated an assignment: " + newName, "✏️");

    displayTasks();
    updateDashboardStats();
    displayUpcomingDeadlines();
    updateDailyProgress();
    displayCalendar();
}


// Complete or undo task
function toggleTask(index) {

    if (index < 0 || index >= tasks.length) return;

    tasks[index].completed = !tasks[index].completed;

    saveTasks();

    addActivity(
        tasks[index].completed
            ? "Completed: " + tasks[index].name
            : "Reopened: " + tasks[index].name,
        "✅"
    );

    displayTasks();
    updateDashboardStats();
    displayUpcomingDeadlines();
    updateDailyProgress();
    displayCalendar();
}


// Delete task
function deleteTask(index) {

    if (index < 0 || index >= tasks.length) return;

    if (!confirm("Are you sure you want to delete this assignment?")) {
        return;
    }

    let deletedTask = tasks[index].name;

    tasks.splice(index, 1);

    saveTasks();

    addActivity("Deleted assignment: " + deletedTask, "🗑️");

    displayTasks();
    updateDashboardStats();
    displayUpcomingDeadlines();
    updateDailyProgress();
    displayCalendar();
}


// Dashboard assignment statistics
function updateDashboardStats() {

    let total = tasks.length;

    let completed = tasks.filter(task => task.completed).length;

    let pending = total - completed;

    let totalElement = document.getElementById("totalAssignments");
    let completedElement = document.getElementById("completedTasks");
    let pendingElement = document.getElementById("pendingTasks");

    if (totalElement) totalElement.textContent = total;
    if (completedElement) completedElement.textContent = completed;
    if (pendingElement) pendingElement.textContent = pending;
}


// ================= UPCOMING DEADLINES =================

function displayUpcomingDeadlines() {

    let deadlineList = document.getElementById("upcomingDeadlines");

    if (!deadlineList) return;

    deadlineList.innerHTML = "";

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let upcomingTasks = tasks.filter(task => {

        if (!task.date || task.completed) return false;

        let dueDate = new Date(task.date + "T00:00:00");

        return dueDate >= today;
    });

    upcomingTasks.sort((a, b) =>
        a.date.localeCompare(b.date)
    );

    if (upcomingTasks.length === 0) {
        deadlineList.textContent = "No upcoming deadlines.";
        return;
    }

    upcomingTasks.forEach(task => {

        let div = document.createElement("div");
        div.className = "deadline-item";

        let heading = document.createElement("h3");
        heading.textContent = task.name;

        let date = document.createElement("p");
        date.textContent = "Due date: " + task.date;

        let priority = document.createElement("p");
        priority.textContent = "Priority: " + (task.priority || "Medium");

        div.appendChild(heading);
        div.appendChild(date);
        div.appendChild(priority);

        deadlineList.appendChild(div);
    });
}


// ================= ATTENDANCE TRACKER =================

let attendance = JSON.parse(localStorage.getItem("attendance")) || [];


function addAttendance() {

    let subjectInput = document.getElementById("subjectName");
    let totalInput = document.getElementById("totalClasses");
    let attendedInput = document.getElementById("attendedClasses");

    if (!subjectInput || !totalInput || !attendedInput) return;

    let subject = subjectInput.value.trim();
    let total = Number(totalInput.value);
    let attended = Number(attendedInput.value);

    if (
        subject === "" ||
        totalInput.value === "" ||
        attendedInput.value === "" ||
        !Number.isInteger(total) ||
        !Number.isInteger(attended) ||
        total <= 0 ||
        attended < 0 ||
        attended > total
    ) {
        alert("Please enter valid attendance details!");
        return;
    }

    attendance.push({
        subject: subject,
        total: total,
        attended: attended
    });

    localStorage.setItem("attendance", JSON.stringify(attendance));

    addActivity("Added attendance for " + subject, "📚");

    displayAttendance();

    subjectInput.value = "";
    totalInput.value = "";
    attendedInput.value = "";
}


function displayAttendance() {

    let list = document.getElementById("attendanceList");

    if (!list) return;

    list.innerHTML = "";

    attendance.forEach((item, index) => {

        let percentage = item.total > 0
            ? (item.attended / item.total) * 100
            : 0;

        let div = document.createElement("div");
        div.className = "attendance-item";

        let heading = document.createElement("h3");
        heading.textContent = item.subject;

        let details = document.createElement("p");
        details.textContent =
            item.attended + " / " + item.total + " classes attended";

        let percentageText = document.createElement("h4");
        percentageText.textContent = percentage.toFixed(2) + "%";

        let progress = document.createElement("div");
        progress.className = "progress-bar";

        let fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = percentage + "%";

        progress.appendChild(fill);

        let message = document.createElement("p");
        message.className = percentage < 75 ? "low" : "good";

        message.textContent = percentage < 75
            ? "Below 75% - Needs attention"
            : "Good attendance";

        let button = document.createElement("button");
        button.textContent = "Delete Subject";
        button.onclick = () => deleteAttendance(index);

        div.appendChild(heading);
        div.appendChild(details);
        div.appendChild(percentageText);
        div.appendChild(progress);
        div.appendChild(message);
        div.appendChild(button);

        list.appendChild(div);
    });

    updateOverallAttendance();
}


function deleteAttendance(index) {

    if (index < 0 || index >= attendance.length) return;

    attendance.splice(index, 1);

    localStorage.setItem("attendance", JSON.stringify(attendance));

    displayAttendance();
}


function updateOverallAttendance() {

    let totalClasses = 0;
    let attendedClasses = 0;

    attendance.forEach(item => {
        totalClasses += Number(item.total);
        attendedClasses += Number(item.attended);
    });

    let percentage = totalClasses > 0
        ? (attendedClasses / totalClasses) * 100
        : 0;

    let overall = document.getElementById("overallAttendance");

    if (overall) {
        overall.textContent = percentage.toFixed(2) + "%";
    }
}


// ================= STUDY HOURS TRACKER =================

let studySeconds = Number(localStorage.getItem("studySeconds")) || 0;

let dailyStudy = JSON.parse(
    localStorage.getItem("dailyStudy")
) || {};


function updateStudyHours() {

    let hours = Math.floor(studySeconds / 3600);
    let minutes = Math.floor((studySeconds % 3600) / 60);

    let studyHoursElement = document.getElementById("studyHours");

    if (studyHoursElement) {
        studyHoursElement.textContent =
            hours + " hrs " + minutes + " mins";
    }

    localStorage.setItem("studySeconds", studySeconds);
}


// ================= STUDY TIMER =================

let timerSeconds = 25 * 60;
let timerInterval = null;
let timerRunning = false;


function updateTimerDisplay() {

    let minutes = Math.floor(timerSeconds / 60);
    let seconds = timerSeconds % 60;

    let timerElement = document.getElementById("timer");

    if (timerElement) {
        timerElement.textContent =
            String(minutes).padStart(2, "0") + ":" +
            String(seconds).padStart(2, "0");
    }
}


function startTimer() {

    if (timerRunning) return;

    if (timerSeconds <= 0) {
        resetTimer();
    }

    timerRunning = true;

    let status = document.getElementById("timerStatus");

    if (status) {
        status.textContent = "Focus time! Keep studying.";
    }

    timerInterval = setInterval(function () {

        timerSeconds--;
        studySeconds++;

        let today = new Date().toLocaleDateString("en-CA");

        dailyStudy[today] = (dailyStudy[today] || 0) + 1;

        localStorage.setItem(
            "dailyStudy",
            JSON.stringify(dailyStudy)
        );

        updateTimerDisplay();
        updateStudyHours();
        updateDailyProgress();
        displayWeeklyChart();

        if (timerSeconds <= 0) {

            clearInterval(timerInterval);

            timerInterval = null;
            timerRunning = false;

            if (status) {
                status.textContent =
                    "Session completed! Take a 5-minute break.";
            }

            addActivity("Completed a study session", "⏱️");

            alert("Congratulations! Your study session is complete.");
        }

    }, 1000);
}


function pauseTimer() {

    clearInterval(timerInterval);

    timerInterval = null;
    timerRunning = false;

    let status = document.getElementById("timerStatus");

    if (status) {
        status.textContent = "Timer paused. Resume when ready.";
    }
}


function resetTimer() {

    clearInterval(timerInterval);

    timerInterval = null;
    timerRunning = false;

    timerSeconds = 25 * 60;

    updateTimerDisplay();

    let status = document.getElementById("timerStatus");

    if (status) {
        status.textContent = "Ready to focus?";
    }
}


// ================= DAILY PROGRESS TRACKER =================

let studyGoal = Number(localStorage.getItem("studyGoal")) || 0;


function saveStudyGoal() {

    let input = document.getElementById("studyGoal");

    if (!input) return;

    let goal = Number(input.value);

    if (!Number.isFinite(goal) || goal <= 0) {
        alert("Please enter a valid study goal!");
        return;
    }

    studyGoal = goal;

    localStorage.setItem("studyGoal", studyGoal);

    updateDailyProgress();

    input.value = "";
}


function updateDailyProgress() {

    // Assignment progress
    let total = tasks.length;

    let completed = tasks.filter(task => task.completed).length;

    let assignmentPercentage = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    let assignmentText = document.getElementById("assignmentProgress");
    let assignmentBar = document.getElementById("assignmentProgressBar");

    if (assignmentText) {
        assignmentText.textContent =
            assignmentPercentage + "% completed (" +
            completed + "/" + total + ")";
    }

    if (assignmentBar) {
        assignmentBar.style.width = assignmentPercentage + "%";
    }


    // Today's study goal progress
    let today = new Date().toLocaleDateString("en-CA");

    let studiedMinutes = Math.floor(
        (dailyStudy[today] || 0) / 60
    );

    let studyPercentage = studyGoal > 0
        ? Math.min(Math.round((studiedMinutes / studyGoal) * 100), 100)
        : 0;

    let studyText = document.getElementById("studyGoalText");
    let studyBar = document.getElementById("studyGoalBar");

    if (studyText) {
        studyText.textContent = studyGoal > 0
            ? studiedMinutes + " / " + studyGoal +
              " minutes completed (" + studyPercentage + "%)"
            : "No study goal set.";
    }

    if (studyBar) {
        studyBar.style.width = studyPercentage + "%";
    }
}


// ================= DAILY MOTIVATION =================

function updateMotivation() {

    let hour = new Date().getHours();

    let greeting = document.getElementById("greeting");

    if (greeting) {

        if (hour < 12) {
            greeting.textContent = "Good Morning! ☀️";
        } else if (hour < 17) {
            greeting.textContent = "Good Afternoon! 🌤️";
        } else {
            greeting.textContent = "Good Evening! 🌙";
        }
    }

    let quotes = [
        "Small steps every day lead to big results.",
        "Your future is created by what you do today.",
        "Don't stop until you are proud.",
        "Consistency is more important than perfection.",
        "Believe in yourself and keep learning.",
        "Every expert was once a beginner.",
        "Focus on progress, not perfection."
    ];

    let randomIndex = Math.floor(Math.random() * quotes.length);

    let quoteElement = document.getElementById("motivationalQuote");

    if (quoteElement) {
        quoteElement.textContent = quotes[randomIndex];
    }
}


// ================= CALENDAR VIEW =================

let calendarDate = new Date();


function displayCalendar() {

    let calendarMonth = document.getElementById("calendarMonth");
    let calendar = document.getElementById("calendarDays");

    if (!calendar || !calendarMonth) return;

    let year = calendarDate.getFullYear();
    let month = calendarDate.getMonth();

    calendarMonth.textContent =
        calendarDate.toLocaleString("default", { month: "long" }) +
        " " + year;

    let firstDay = new Date(year, month, 1).getDay();
    let daysInMonth = new Date(year, month + 1, 0).getDate();

    calendar.innerHTML = "";

    let weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(day => {

        let div = document.createElement("div");
        div.className = "calendar-weekday";
        div.textContent = day;

        calendar.appendChild(div);
    });


    // Empty spaces before first day
    for (let i = 0; i < firstDay; i++) {

        let empty = document.createElement("div");
        empty.className = "calendar-empty";

        calendar.appendChild(empty);
    }


    // Calendar dates
    for (let day = 1; day <= daysInMonth; day++) {

        let div = document.createElement("button");

        div.type = "button";
        div.className = "calendar-date";
        div.textContent = day;

        let dateString =
            year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

        let hasTask = tasks.some(task =>
            task.date === dateString && !task.completed
        );

        if (hasTask) {
            div.classList.add("has-task");
        }

        let today = new Date();

        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            div.classList.add("today");
        }

        div.onclick = () => showDateTasks(dateString);

        calendar.appendChild(div);
    }
}


// Change month
function changeMonth(amount) {

    calendarDate.setDate(1);
    calendarDate.setMonth(calendarDate.getMonth() + amount);

    displayCalendar();
}


// Show assignments for selected date
function showDateTasks(dateString) {

    let container = document.getElementById("selectedDateTasks");

    if (!container) return;

    let selectedTasks = tasks.filter(task =>
        task.date === dateString
    );

    container.innerHTML = "";

    let heading = document.createElement("h3");
    heading.textContent = "Assignments for " + dateString;

    container.appendChild(heading);

    if (selectedTasks.length === 0) {

        let message = document.createElement("p");
        message.textContent = "No assignments on this date.";

        container.appendChild(message);
        return;
    }

    selectedTasks.forEach(task => {

        let div = document.createElement("div");
        div.className = "calendar-task";

        div.textContent =
            task.name + " - " +
            (task.completed ? "Completed" : "Pending");

        container.appendChild(div);
    });
}


// ================= NOTES MANAGER =================

let notes = JSON.parse(localStorage.getItem("notes")) || [];


function saveNotes() {
    localStorage.setItem("notes", JSON.stringify(notes));
}


// Add new note
function addNote() {

    let titleInput = document.getElementById("noteTitle");
    let subjectInput = document.getElementById("noteSubject");
    let contentInput = document.getElementById("noteContent");

    if (!titleInput || !subjectInput || !contentInput) return;

    let title = titleInput.value.trim();
    let subject = subjectInput.value.trim();
    let content = contentInput.value.trim();

    if (!title || !subject || !content) {
        alert("Please fill all note details!");
        return;
    }

    notes.push({
        title: title,
        subject: subject,
        content: content
    });

    saveNotes();
    displayNotes();

    addActivity("Added a new note: " + title, "📒");

    titleInput.value = "";
    subjectInput.value = "";
    contentInput.value = "";
}


// Display notes
function displayNotes() {

    let notesList = document.getElementById("notesList");

    if (!notesList) return;

    notesList.innerHTML = "";

    let searchInput = document.getElementById("noteSearch");

    let searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    let filteredNotes = notes
        .map((note, index) => ({ note, index }))
        .filter(({ note }) =>
            (note.title || "").toLowerCase().includes(searchText) ||
            (note.subject || "").toLowerCase().includes(searchText)
        );

    if (filteredNotes.length === 0) {
        notesList.textContent = "No matching notes found.";
        return;
    }

    filteredNotes.forEach(({ note, index }) => {

        let div = document.createElement("div");
        div.className = "saved-note";

        let title = document.createElement("h3");
        title.textContent = note.title;

        let subject = document.createElement("p");
        subject.textContent = "Subject: " + note.subject;

        let content = document.createElement("p");
        content.textContent = note.content;

        // Edit button
        let editButton = document.createElement("button");
        editButton.textContent = "Edit Note";
        editButton.onclick = () => editNote(index);

        // Delete button
        let deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete Note";
        deleteButton.onclick = () => deleteNote(index);

        div.appendChild(title);
        div.appendChild(subject);
        div.appendChild(content);
        div.appendChild(editButton);
        div.appendChild(deleteButton);

        notesList.appendChild(div);
    });
}


// Delete note
function deleteNote(index) {

    if (index < 0 || index >= notes.length) return;

    if (!confirm("Are you sure you want to delete this note?")) {
        return;
    }

    let deletedTitle = notes[index].title;

    notes.splice(index, 1);

    saveNotes();
    displayNotes();

    addActivity("Deleted note: " + deletedTitle, "🗑️");
}


// Edit note
function editNote(index) {

    if (index < 0 || index >= notes.length) return;

    let note = notes[index];

    let newTitle = prompt("Edit note title:", note.title);

    if (newTitle === null) return;

    newTitle = newTitle.trim();

    if (!newTitle) {
        alert("Title cannot be empty!");
        return;
    }

    let newSubject = prompt("Edit subject:", note.subject);

    if (newSubject === null) return;

    newSubject = newSubject.trim();

    if (!newSubject) {
        alert("Subject cannot be empty!");
        return;
    }

    let newContent = prompt("Edit note content:", note.content);

    if (newContent === null) return;

    newContent = newContent.trim();

    if (!newContent) {
        alert("Note content cannot be empty!");
        return;
    }

    notes[index] = {
        title: newTitle,
        subject: newSubject,
        content: newContent
    };

    saveNotes();
    displayNotes();

    addActivity("Updated note: " + newTitle, "✏️");
}


// ================= WEEKLY STUDY CHART =================

function displayWeeklyChart() {

    const chart = document.getElementById("weeklyChart");

    if (!chart) return;

    chart.innerHTML = "";

    const today = new Date();
    const dayOfWeek = today.getDay();

    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);

    for (let i = 0; i < 7; i++) {

        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const dateKey = date.toLocaleDateString("en-CA");

        const seconds = dailyStudy[dateKey] || 0;
        const minutes = Math.floor(seconds / 60);

        const height = Math.min((minutes / 120) * 130, 130);

        const dayName = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        const dayDiv = document.createElement("div");
        dayDiv.className = "chart-day";

        dayDiv.innerHTML = `
            <small>${minutes} min</small>
            <div class="chart-bar"
                 style="height: ${Math.max(height, 4)}px">
            </div>
            <span>${dayName}</span>
        `;

        chart.appendChild(dayDiv);
    }
}


// ================= ASSIGNMENT OVERVIEW =================

function updateAssignmentChart() {

    let completed = tasks.filter(task => task.completed).length;
    let pending = tasks.length - completed;
    let total = tasks.length;

    let completedPercentage = total > 0
        ? (completed / total) * 100
        : 0;

    let pendingPercentage = total > 0
        ? (pending / total) * 100
        : 0;

    let completedBar = document.getElementById("completedBar");
    let pendingBar = document.getElementById("pendingBar");
    let completedCount = document.getElementById("completedCount");
    let pendingCount = document.getElementById("pendingCount");

    if (completedBar) {
        completedBar.style.width = completedPercentage + "%";
    }

    if (pendingBar) {
        pendingBar.style.width = pendingPercentage + "%";
    }

    if (completedCount) {
        completedCount.textContent = completed;
    }

    if (pendingCount) {
        pendingCount.textContent = pending;
    }
}


// ================= RECENT ACTIVITY =================

let activities = JSON.parse(localStorage.getItem("activities")) || [];


function addActivity(message, icon = "🔔") {

    activities.unshift({
        message: message,
        icon: icon,
        time: new Date().toLocaleString("en-IN")
    });

    activities = activities.slice(0, 10);

    localStorage.setItem(
        "activities",
        JSON.stringify(activities)
    );

    displayActivities();
}


function displayActivities() {

    const activityList = document.getElementById("activityList");

    if (!activityList) return;

    activityList.innerHTML = "";

    if (activities.length === 0) {
        activityList.innerHTML = "<p>No recent activity yet.</p>";
        return;
    }

    activities.forEach(activity => {

        const item = document.createElement("div");
        item.className = "activity-item";

        const icon = document.createElement("div");
        icon.className = "activity-icon";
        icon.textContent = activity.icon;

        const details = document.createElement("div");
        details.className = "activity-details";

        const message = document.createElement("p");
        message.textContent = activity.message;

        const time = document.createElement("small");
        time.textContent = activity.time;

        details.appendChild(message);
        details.appendChild(time);

        item.appendChild(icon);
        item.appendChild(details);

        activityList.appendChild(item);
    });
}


// ================= DEADLINE NOTIFICATIONS =================

function displayDeadlineNotifications() {

    const notificationList =
        document.getElementById("notificationList");

    if (!notificationList) return;

    notificationList.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingTasks = tasks.filter(task => {

        if (!task.date || task.completed) return false;

        const deadline = new Date(task.date + "T00:00:00");

        const difference = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        return difference <= 3;
    });

    if (upcomingTasks.length === 0) {

        notificationList.innerHTML =
            "<p>No upcoming deadlines. You're on track! 🎉</p>";

        return;
    }

    upcomingTasks.forEach(task => {

        const deadline = new Date(task.date + "T00:00:00");

        const difference = Math.ceil(
            (deadline - today) / (1000 * 60 * 60 * 24)
        );

        const item = document.createElement("div");
        item.className = "notification-item";

        if (difference < 0) {
            item.classList.add("overdue");
        }

        const title = document.createElement("strong");
        title.textContent = task.name;

        const message = document.createElement("small");

        if (difference < 0) {
            message.textContent = "⚠️ Overdue";
        } else if (difference === 0) {
            message.textContent = "⏰ Due today";
        } else {
            message.textContent = "📅 Due in " + difference + " day(s)";
        }

        item.appendChild(title);
        item.appendChild(message);

        notificationList.appendChild(item);
    });
}


// ================= NOTIFICATION DROPDOWN =================

function getTaskNotifications() {

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    return tasks.filter(task => {

        if (!task.date || task.completed) {
            return false;
        }

        let dueDate = new Date(task.date + "T00:00:00");

        return dueDate <= today;
    });
}


function updateNotificationCount() {

    let notifications = getTaskNotifications();

    let count = document.getElementById("notificationCount");
    let messageBox = document.getElementById("notificationMessages");

    if (count) {
        count.textContent = notifications.length;
    }

    if (!messageBox) return;

    messageBox.innerHTML = "";

    if (notifications.length === 0) {
        messageBox.innerHTML = "<p>No new notifications.</p>";
        return;
    }

    notifications.forEach(task => {

        let item = document.createElement("p");

        let today = new Date();
        today.setHours(0, 0, 0, 0);

        let dueDate = new Date(task.date + "T00:00:00");

        let status = dueDate < today
            ? "Overdue"
            : "Due Today";

        item.textContent = task.name + " - " + status;

        messageBox.appendChild(item);
    });
}


function toggleNotifications() {

    let dropdown = document.getElementById("notificationDropdown");

    if (!dropdown) return;

    updateNotificationCount();

    dropdown.classList.toggle("show");
}


// ================= DARK MODE =================

function toggleTheme() {

    document.body.classList.toggle("dark-mode");

    let isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "dashboardTheme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();
}


function updateThemeButton() {

    let button = document.getElementById("themeToggle");

    if (!button) return;

    let isDark = document.body.classList.contains("dark-mode");

    button.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}


function loadTheme() {

    let savedTheme = localStorage.getItem("dashboardTheme");

    if (savedTheme === "dark") {
        document.body.classList.add("dark-mode");
    }

    updateThemeButton();
}


// ================= LIVE DIGITAL CLOCK =================

function updateLiveClock() {

    const clock = document.getElementById("liveClock");
    const date = document.getElementById("liveDate");

    if (!clock || !date) return;

    const now = new Date();

    clock.textContent = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    date.textContent = now.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


// ================= ACTIVE SIDEBAR NAVIGATION =================

function updateActiveNavigation() {

    const sections = document.querySelectorAll(
        ".main-content section[id]"
    );

    const navLinks = document.querySelectorAll(
        ".sidebar nav a"
    );

    let currentSection = "";

    sections.forEach(section => {

        const sectionTop = section.offsetTop;

        if (window.scrollY >= sectionTop - 150) {
            currentSection = section.getAttribute("id");
        }
    });

    navLinks.forEach(link => {

        link.classList.remove("active");

        if (link.getAttribute("href") === "#" + currentSection) {
            link.classList.add("active");
        }
    });
}


// ================= INITIALIZE DASHBOARD =================

function initializeDashboard() {

    // Tasks
    displayTasks();
    updateDashboardStats();

    // Attendance
    displayAttendance();

    // Deadlines
    displayUpcomingDeadlines();
    displayDeadlineNotifications();

    // Study timer and hours
    updateTimerDisplay();
    updateStudyHours();
    updateDailyProgress();

    // Calendar
    displayCalendar();

    // Notes
    displayNotes();

    // Other dashboard sections
    displayWeeklyChart();
    updateAssignmentChart();
    displayActivities();

    // Notifications
    updateNotificationCount();

    // Motivation and theme
    updateMotivation();
    loadTheme();

    // Clock
    updateLiveClock();

    // Navigation
    updateActiveNavigation();
}


// Run after HTML loads
if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeDashboard
    );

} else {

    initializeDashboard();
}


// Update clock every second
setInterval(updateLiveClock, 1000);


// Update active navigation while scrolling
window.addEventListener("scroll", updateActiveNavigation);
window.addEventListener("load", updateActiveNavigation);
