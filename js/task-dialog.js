
// Fenêtre d'ajout des tâches et initialisation

function openTaskDialog(target) {
    taskCreationTarget = target;

    taskForm.reset();
    taskMinutesInput.value = "25";

    taskDialog.showModal();
    taskTitleInput.focus();
}


// Ouvrir la fenêtre depuis À classer

function openBacklogTaskDialog() {
    openTaskDialog("backlog");
}


// Ouvrir la fenêtre depuis À faire maintenant

function openNowTaskDialog() {
    openTaskDialog("now");
}


// Ouvrir la fenêtre depuis la roue

function openWheelTaskDialog() {
    openTaskDialog("now");
}


// Fermer la fenêtre

function closeTaskCreationDialog() {
    taskDialog.close();
}


// Fermer en cliquant à l'extérieur

function handleTaskDialogBackdropClick(event) {
    if (event.target === taskDialog) {
        taskDialog.close();
    }
}


// Ajouter une nouvelle tâche

function handleTaskFormSubmit(event) {
    event.preventDefault();

    const title = taskTitleInput.value.trim();
    const minutes = Number(taskMinutesInput.value);

    if (!title) {
        taskTitleInput.focus();
        return;
    }

    if (!Number.isInteger(minutes) || minutes < 1) {
        taskMinutesInput.focus();
        return;
    }

    tasks.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        title: title,
        minutes: minutes,
        completed: false,
        status: taskCreationTarget,
        plannedDate: null,
        needsReschedule: false
    });

    saveTasks();
    renderTasks();
    taskDialog.close();

    announcement.textContent =
        `Tâche ajoutée à ${taskCreationTarget === "now" ? "À faire maintenant" : "À classer"} : ${title}`;
}


// Écoute des boutons et du formulaire

openBacklogDialog.addEventListener("click", openBacklogTaskDialog);
openNowDialog.addEventListener("click", openNowTaskDialog);

document.getElementById("open-task-dialog-wheel")
    .addEventListener("click", openWheelTaskDialog);

closeTaskDialog.addEventListener("click", closeTaskCreationDialog);

taskDialog.addEventListener("click", handleTaskDialogBackdropClick);
taskForm.addEventListener("submit", handleTaskFormSubmit);


// Afficher les tâches enregistrées au chargement

renderTasks();
