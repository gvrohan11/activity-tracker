const { ipcRenderer } = require('electron');

const startBtn = document.getElementById('startBtn');
const taskInput = document.getElementById('taskInput');
const status = document.getElementById('status');
const timerElement = document.getElementById('timer');

let isTracking = false;
let timerInterval;
let seconds = 0;

function formatTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  
  return [hours, minutes, secs]
    .map(v => v < 10 ? '0' + v : v)
    .join(':');
}

function updateTimer() {
  seconds++;
  timerElement.textContent = formatTime(seconds);
}

startBtn.addEventListener('click', () => {
  if (!isTracking) {
    const task = taskInput.value.trim();
    if (!task) {
      alert('Please enter a task!');
      return;
    }
    
    isTracking = true;
    startBtn.textContent = 'Stop';
    status.textContent = `Tracking: ${task}`;
    
    // Start Timer
    seconds = 0;
    timerElement.textContent = '00:00:00';
    timerElement.style.display = 'block';
    timerInterval = setInterval(updateTimer, 1000);
    
    console.log('Started tracking:', task);
    
    // Tell main process to start tracking
    ipcRenderer.send('start-tracking', task);
    
  } else {
    isTracking = false;
    startBtn.textContent = 'Start';
    status.textContent = 'Session ended';
    
    // Stop Timer
    clearInterval(timerInterval);
    
    console.log('Stopped tracking');

    // Tell main process to stop tracking
    ipcRenderer.send('stop-tracking');
  }
});

// Listen for activity updates from main process
ipcRenderer.on('activity-update', (event, data) => {
  console.log('Activity update received:', data);
  status.textContent = `Active: ${data.appName}`;
  
  // TODO: Update UI with productivity status (green/yellow/red)
});