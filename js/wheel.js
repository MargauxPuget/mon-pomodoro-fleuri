
// Gestion de la roue de la chance

const wheelCanvas = document.getElementById("task-wheel");
const wheelContext = wheelCanvas.getContext("2d");

const wheelSpinButton = document.getElementById("spin-wheel-button");

const wheelNowList = document.getElementById("wheel-task-list");
const wheelNowEmpty = document.getElementById("wheel-task-empty");
const wheelTaskSummary = document.getElementById("wheel-task-summary");

const wheelResultDialog = document.getElementById("wheel-result-dialog");
const wheelResultTask = document.getElementById("wheel-result-task");
const wheelCompleteButton = document.getElementById("wheel-complete-task");
const wheelKeepButton = document.getElementById("wheel-keep-task");

const wheelColors = [
    "#e7a1b0", // Rose fleuri
    "#f3b6a8", // Pêche
    "#c7b1d8", // Lavande
    "#a9b8d5", // Bleu pervenche
    "#d6a0c4", // Mauve
    "#b7c9a8", // Vert tendre
    "#f0c2d0"  // Rose clair
];

const wheelSpinDuration = 4000;

let wheelRotation = 0;
let wheelIsSpinning = false;
let wheelStartTime = 0;
let wheelStartRotation = 0;
let wheelTotalRotation = 0;
let selectedWheelTaskId = null;


// Récupérer toutes les tâches de la liste

function getWheelTasks() {
    return tasks.filter(function (task) {
        return task.status === "now";
    });
}


// Récupérer uniquement les tâches non terminées

function getActiveWheelTasks() {
    return getWheelTasks().filter(function (task) {
        return !task.completed;
    });
}


// Dessiner la roue

function drawWheel() {
    wheelContext.clearRect(
        0,
        0,
        wheelCanvas.width,
        wheelCanvas.height
    );

    const nowTasks = getActiveWheelTasks();

    wheelSpinButton.disabled = wheelIsSpinning || nowTasks.length === 0;

    const centerX = wheelCanvas.width / 2;
    const centerY = wheelCanvas.height / 2;
    const radius = 235;

    if (nowTasks.length === 0) {
        wheelContext.fillStyle = "#66534e";
        wheelContext.font = "20px sans-serif";
        wheelContext.textAlign = "center";
        wheelContext.textBaseline = "middle";

        wheelContext.fillText(
            "Toutes les tâches sont terminées !",
            centerX,
            centerY
        );

        return;
    }

    const segmentAngle = (2 * Math.PI) / nowTasks.length;

    nowTasks.forEach(function (task, index) {
        const startAngle = wheelRotation + index * segmentAngle;
        const endAngle = startAngle + segmentAngle;

        wheelContext.beginPath();
        wheelContext.moveTo(centerX, centerY);

        wheelContext.arc(
            centerX,
            centerY,
            radius,
            startAngle,
            endAngle
        );

        wheelContext.closePath();

        wheelContext.fillStyle = wheelColors[index % wheelColors.length];
        wheelContext.fill();

        wheelContext.strokeStyle = "#fffaf5";
        wheelContext.lineWidth = 3;
        wheelContext.stroke();

        // Afficher le nom de la tâche
        wheelContext.save();
        wheelContext.translate(centerX, centerY);
        wheelContext.rotate(startAngle + segmentAngle / 2);

        wheelContext.fillStyle = "#66534e";
        wheelContext.font = "bold 15px sans-serif";
        wheelContext.textAlign = "right";
        wheelContext.textBaseline = "middle";

        let taskTitle = task.title;

        if (taskTitle.length > 22) {
            taskTitle = taskTitle.substring(0, 19) + "...";
        }

        wheelContext.fillText(taskTitle, radius - 18, 0);
        wheelContext.restore();
    });

    // Cercle central
    wheelContext.beginPath();
    wheelContext.arc(centerX, centerY, 42, 0, 2 * Math.PI);
    wheelContext.fillStyle = "#fffaf5";
    wheelContext.fill();

    wheelContext.strokeStyle = "#d98f9d";
    wheelContext.lineWidth = 3;
    wheelContext.stroke();
}


// Afficher les tâches avec le design de la page Pomodoro

function renderWheelTaskList() {
    wheelNowList.replaceChildren();

    const nowTasks = getWheelTasks();

    nowTasks.forEach(function (task) {
        const item = document.createElement("li");
        item.className = "task-item";

        if (task.completed) {
            item.classList.add("is-completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-checkbox";
        checkbox.checked = task.completed;
        checkbox.dataset.taskId = task.id;

        checkbox.setAttribute(
            "aria-label",
            "Terminer : " + task.title
        );

        checkbox.addEventListener(
            "change",
            handleWheelTaskCheckboxChange
        );

        const title = document.createElement("span");
        title.className = "task-item-title";
        title.textContent = task.title;

        if (task.completed) {
            title.classList.add("is-completed-title");
        }

        const duration = document.createElement("span");
        duration.className = "task-item-sessions";
        duration.textContent = task.minutes + " min";

        item.append(checkbox, title, duration);
        wheelNowList.appendChild(item);
    });

    wheelNowEmpty.hidden = nowTasks.length > 0;

    const completedCount = nowTasks.filter(function (task) {
        return task.completed;
    }).length;

    wheelTaskSummary.textContent =
        completedCount + " tâche(s) terminée(s) sur " + nowTasks.length + ".";
}


// Cocher ou décocher une tâche depuis la page de la roue

function handleWheelTaskCheckboxChange(event) {
    const taskId = event.target.dataset.taskId;

    const task = tasks.find(function (item) {
        return item.id === taskId;
    });

    if (!task) {
        return;
    }

    task.completed = event.target.checked;

    saveTasks();
    renderTasks();
}


// Actualiser la roue et sa liste

function renderWheel() {
    renderWheelTaskList();
    drawWheel();
}


// Lancer la rotation

function startWheelSpin() {
    const nowTasks = getActiveWheelTasks();

    if (wheelIsSpinning || nowTasks.length === 0) {
        return;
    }

    wheelIsSpinning = true;
    wheelSpinButton.disabled = true;

    wheelStartTime = performance.now();
    wheelStartRotation = wheelRotation;

    wheelTotalRotation =
        (Math.PI * 2 * 6) + (Math.random() * Math.PI * 2);

    requestAnimationFrame(animateWheelSpin);
}


// Animer la roue pendant quatre secondes

function animateWheelSpin(timestamp) {
    const elapsedTime = timestamp - wheelStartTime;

    let progress = elapsedTime / wheelSpinDuration;

    if (progress > 1) {
        progress = 1;
    }

    const easedProgress = 1 - Math.pow(1 - progress, 3);

    wheelRotation =
        wheelStartRotation + wheelTotalRotation * easedProgress;

    drawWheel();

    if (progress < 1) {
        requestAnimationFrame(animateWheelSpin);
        return;
    }

    wheelIsSpinning = false;

    drawWheel();
    showSelectedWheelTask();
}


// Déterminer la tâche désignée par la feuille

function showSelectedWheelTask() {
    const nowTasks = getActiveWheelTasks();

    if (nowTasks.length === 0) {
        return;
    }

    const fullTurn = Math.PI * 2;

    let pointerAngle = (-wheelRotation) % fullTurn;

    if (pointerAngle < 0) {
        pointerAngle += fullTurn;
    }

    const segmentAngle = fullTurn / nowTasks.length;
    const selectedIndex = Math.floor(pointerAngle / segmentAngle);

    const selectedTask = nowTasks[selectedIndex];

    if (!selectedTask) {
        return;
    }

    selectedWheelTaskId = selectedTask.id;

    wheelResultTask.textContent =
        "🍃 " + selectedTask.title + " (" + selectedTask.minutes + " min)";

    wheelResultDialog.showModal();
}


// Marquer la tâche sélectionnée comme terminée

function completeSelectedWheelTask() {
    const selectedTask = tasks.find(function (task) {
        return task.id === selectedWheelTaskId;
    });

    if (selectedTask && selectedTask.status === "now") {
        selectedTask.completed = true;

        saveTasks();
        renderTasks();
    }

    closeWheelResultDialog();
}


// Garder la tâche sans la terminer

function keepSelectedWheelTask() {
    closeWheelResultDialog();
}


// Fermer la fenêtre de résultat

function closeWheelResultDialog() {
    wheelResultDialog.close();
    selectedWheelTaskId = null;
}


// Écoute des boutons

wheelSpinButton.addEventListener("click", startWheelSpin);

wheelCompleteButton.addEventListener(
    "click",
    completeSelectedWheelTask
);

wheelKeepButton.addEventListener(
    "click",
    keepSelectedWheelTask
);


// Premier affichage

renderWheel();
