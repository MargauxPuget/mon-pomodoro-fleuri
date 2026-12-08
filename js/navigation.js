
// Navigation entre Pomodoro et la roue de la chance

const pomodoroButton = document.getElementById("show-pomodoro-button");
const wheelButton = document.getElementById("show-wheel-button");

const pomodoroPage = document.querySelector(".workspace-grid");
const wheelPage = document.getElementById("wheel-page");

const introSection = document.querySelector(".intro");
const planningSection = document.querySelector(".planning-card");
const quoteSection = document.querySelector(".quote-card");


// Afficher la page Pomodoro

function showPomodoroPage() {
    pomodoroPage.hidden = false;
    wheelPage.hidden = true;

    introSection.hidden = false;
    planningSection.hidden = false;
    quoteSection.hidden = false;

    pomodoroButton.classList.add("active");
    wheelButton.classList.remove("active");
}


// Afficher la page de la roue

function showWheelPage() {
    pomodoroPage.hidden = true;
    wheelPage.hidden = false;

    introSection.hidden = true;
    planningSection.hidden = true;
    quoteSection.hidden = true;

    wheelButton.classList.add("active");
    pomodoroButton.classList.remove("active");

    renderWheel();
}


// Écoute des boutons

pomodoroButton.addEventListener("click", showPomodoroPage);
wheelButton.addEventListener("click", showWheelPage);
