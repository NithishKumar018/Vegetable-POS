const { app, BrowserWindow, protocol } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const treeKill = require('tree-kill');
const express = require('express');

let mainWindow;
let backendProcess;
let frontendProcess;
let uploadsServer;

// Config
const isDev = !app.isPackaged;
const FRONTEND_PORT = 5173;
const BACKEND_PORT = 5000;
const UPLOADS_PORT = 5001;

function startUploadsServer() {
    // Serve uploads folder on a separate port for production
    if (!isDev) {
        const uploadsApp = express();
        const uploadsPath = path.join(process.resourcesPath, 'uploads');

        console.log(`Serving uploads from: ${uploadsPath}`);
        uploadsApp.use('/uploads', express.static(uploadsPath));

        uploadsServer = uploadsApp.listen(UPLOADS_PORT, () => {
            console.log(`📁 Uploads server running on http://localhost:${UPLOADS_PORT}`);
        });
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        backgroundColor: '#667eea', // Match gradient start
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            webSecurity: false // Allow loading local resources
        },
        autoHideMenuBar: true,
        icon: path.join(__dirname, 'frontend/public/vite.svg') // Update icon path if needed
    });

    const startUrl = isDev
        ? `http://localhost:${FRONTEND_PORT}`
        : `file://${path.join(__dirname, 'frontend/dist/index.html')}`;

    console.log(`Loading URL: ${startUrl}`);

    // Slight delay to allow servers to start
    setTimeout(() => {
        mainWindow.loadURL(startUrl).catch(err => {
            console.log('Retrying load...');
            setTimeout(() => mainWindow.loadURL(startUrl), 3000);
        });
    }, 5000);

    // mainWindow.webContents.openDevTools();

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

function startBackend() {
    console.log('Starting Backend...');

    // In production (packaged), allow backend to be in resources
    // In dev, it's in the current directory
    const backendPath = isDev
        ? path.join(__dirname, 'backend')
        : path.join(process.resourcesPath, 'backend');

    const serverScript = path.join(backendPath, 'server.js');

    console.log(`Backend Path: ${backendPath}`);
    console.log(`Server Script: ${serverScript}`);

    // Use fork instead of spawn npm to use the bundled Node environment
    backendProcess = require('child_process').fork(serverScript, [], {
        cwd: backendPath,
        env: { ...process.env, PORT: BACKEND_PORT },
        stdio: ['ignore', 'pipe', 'pipe', 'ipc']
    });

    backendProcess.stdout.on('data', (data) => console.log(`Backend Out: ${data}`));
    backendProcess.stderr.on('data', (data) => console.error(`Backend Err: ${data}`));

    backendProcess.on('error', (err) => {
        console.error('Backend process failed to start:', err);
    });
}

function startFrontend() {
    if (!isDev) return; // In production, we serve static files

    console.log('Starting Frontend (Dev)...');
    const frontendPath = path.join(__dirname, 'frontend');

    frontendProcess = spawn('npm', ['run', 'dev'], {
        cwd: frontendPath,
        shell: true
    });

    frontendProcess.stdout.on('data', (data) => console.log(`Frontend: ${data}`));
    frontendProcess.stderr.on('data', (data) => console.error(`Frontend Error: ${data}`));
}

app.whenReady().then(() => {
    startUploadsServer();
    startBackend();
    startFrontend();
    createWindow();

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});

app.on('will-quit', () => {
    console.log('Cleaning up processes...');
    if (backendProcess) treeKill(backendProcess.pid);
    if (frontendProcess) treeKill(frontendProcess.pid);
    if (uploadsServer) uploadsServer.close();
});
