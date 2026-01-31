const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const activeWindow = require('active-win');

let mainWindow;
let trackingInterval = null;
let currentTask = '';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 175,
    frame: true, // No title bar
    transparent: false, // Transparent window
    alwaysOnTop: true, // Stays on top of other windows
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
  
  // Open DevTools for debugging (remove later)
  // mainWindow.webContents.openDevTools();
}

// Listen for start tracking command from renderer
ipcMain.on('start-tracking', async (event, task) => {
  currentTask = task;
  console.log('Starting to track:', task);
  
  // Check active window every 5 seconds
  trackingInterval = setInterval(async () => {
    try {
      const window = await activeWindow();
      
      if (window) {
        const activityData = {
          appName: window.owner.name,
          windowTitle: window.title,
          timestamp: new Date().toISOString()
        };
        
        console.log('Current activity:', activityData);
        
        // Send activity data back to renderer for display
        mainWindow.webContents.send('activity-update', activityData);
        
        // TODO: Send this to your backend API for classification
        // classifyActivity(currentTask, activityData);
      }
    } catch (error) {
      console.error('Error getting active window:', error);
    }
  }, 5000); // Check every 5 seconds
});

// Listen for stop tracking command
ipcMain.on('stop-tracking', () => {
  console.log('Stopping tracking');
  if (trackingInterval) {
    clearInterval(trackingInterval);
    trackingInterval = null;
  }
});

app.whenReady().then(createWindow);

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (trackingInterval) {
    clearInterval(trackingInterval);
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});