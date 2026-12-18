
// ======================================
// CHRONO - STOPWATCH APPLICATION
// ======================================

// Get HTML elements
const hoursDisplay = document.getElementById("hours");
const minutesDisplay = document.getElementById("minutes");
const secondsDisplay = document.getElementById("seconds");
const millisecondsDisplay = document.getElementById("milliseconds");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const lapBtn = document.getElementById("lapBtn");
const clearLapsBtn = document.getElementById("clearLapsBtn");

const lapList = document.getElementById("lapList");
const lapCount = document.getElementById("lapCount");
const bestLapDisplay = document.getElementById("bestLap");
const slowestLapDisplay = document.getElementById("slowestLap");

const statusBox = document.querySelector(".status");
const statusText = document.getElementById("statusText");

// ======================================
// STOPWATCH VARIABLES
// ======================================

let startTime = 0;
let elapsedTime = 0;
let animationFrame = null;
let isRunning = false;

let laps = [];
let lastLapTime = 0;

// ======================================
// TIME FORMATTING
// ======================================

function formatTime(time) {

    const totalMilliseconds = Math.floor(time / 10);

    const hours = Math.floor(totalMilliseconds / 360000);
    const minutes = Math.floor((totalMilliseconds % 360000) / 6000);
    const seconds = Math.floor((totalMilliseconds % 6000) / 100);
    const milliseconds = totalMilliseconds % 100;

    return {
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
        milliseconds: String(milliseconds).padStart(2, "0")
    };
}

// ======================================
// UPDATE TIMER DISPLAY
// ======================================

function updateDisplay(time) {

    const formatted = formatTime(time);

    hoursDisplay.textContent = formatted.hours;
    minutesDisplay.textContent = formatted.minutes;
    secondsDisplay.textContent = formatted.seconds;
    millisecondsDisplay.textContent = formatted.milliseconds;
}

// ======================================
// STOPWATCH LOOP
// ======================================

function updateTimer() {

    if (!isRunning) return;

    elapsedTime = performance.now() - startTime;

    updateDisplay(elapsedTime);

    animationFrame = requestAnimationFrame(updateTimer);
}

// ======================================
// START / PAUSE BUTTON
// ======================================

startBtn.addEventListener("click", function () {

    if (!isRunning) {

        startTime = performance.now() - elapsedTime;

        isRunning = true;

        statusText.textContent = "STOPWATCH RUNNING";
        statusBox.classList.add("running");

        startBtn.textContent = "Pause";
        lapBtn.disabled = false;

        updateTimer();

    } else {

        isRunning = false;

        cancelAnimationFrame(animationFrame);

        statusText.textContent = "STOPWATCH PAUSED";
        statusBox.classList.remove("running");

        startBtn.textContent = "Resume";
    }

});

// ======================================
// LAP FUNCTIONALITY
// ======================================

lapBtn.addEventListener("click", function () {

    if (!isRunning) return;

    const currentTime = elapsedTime;

    const lapDuration = currentTime - lastLapTime;

    lastLapTime = currentTime;

    laps.unshift({
        number: laps.length + 1,
        duration: lapDuration,
        total: currentTime
    });

    renderLaps();

});

// ======================================
// RENDER LAP HISTORY
// ======================================

function renderLaps() {

    lapList.innerHTML = "";

    laps.forEach(function (lap, index) {

        const lapElement = document.createElement("div");

        lapElement.className = "lap-item";

        lapElement.innerHTML = `
            <span class="lap-number">Lap ${laps.length - index}</span>
            <span class="lap-time">${formatLapTime(lap.duration)}</span>
            <span>${formatLapTime(lap.total)}</span>
        `;

        lapList.appendChild(lapElement);

    });

    updateStatistics();
}

// ======================================
// FORMAT LAP TIME
// ======================================

function formatLapTime(time) {

    const formatted = formatTime(time);

    return `${formatted.minutes}:${formatted.seconds}.${formatted.milliseconds}`;
}

// ======================================
// LAP STATISTICS
// ======================================

function updateStatistics() {

    lapCount.textContent = String(laps.length).padStart(2, "0");

    if (laps.length === 0) {

        bestLapDisplay.textContent = "--:--.--";
        slowestLapDisplay.textContent = "--:--.--";

        return;
    }

    const durations = laps.map(lap => lap.duration);

    const bestLap = Math.min(...durations);
    const slowestLap = Math.max(...durations);

    bestLapDisplay.textContent = formatLapTime(bestLap);
    slowestLapDisplay.textContent = formatLapTime(slowestLap);
}

// ======================================
// RESET FUNCTIONALITY
// ======================================

resetBtn.addEventListener("click", function () {

    isRunning = false;

    cancelAnimationFrame(animationFrame);

    elapsedTime = 0;
    startTime = 0;
    lastLapTime = 0;

    updateDisplay(0);

    startBtn.textContent = "Start";

    statusText.textContent = "READY TO START";
    statusBox.classList.remove("running");

    lapBtn.disabled = true;

    laps = [];

    renderLaps();

    lapList.innerHTML = `
        <div class="empty-state">
            <p>No laps recorded yet</p>
            <span>Start the stopwatch and press Lap.</span>
        </div>
    `;

});

// ======================================
// CLEAR LAP HISTORY
// ======================================

clearLapsBtn.addEventListener("click", function () {

    laps = [];

    lastLapTime = elapsedTime;

    lapList.innerHTML = `
        <div class="empty-state">
            <p>No laps recorded yet</p>
            <span>Start the stopwatch and press Lap.</span>
        </div>
    `;

    updateStatistics();

});

// ======================================
// INITIAL DISPLAY
// ======================================

updateDisplay(0);
updateStatistics();
