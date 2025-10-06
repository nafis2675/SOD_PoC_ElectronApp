const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs-extra');
const isDev = require('electron-is-dev');
const findFreePort = require('find-free-port');

class ObjectDetectionElectronApp {
    constructor() {
        this.mainWindow = null;
        this.pythonProcess = null;
        this.serverPort = 8080;
        this.serverReady = false;
        this.isQuitting = false;
    }

    async initialize() {
        // Find available port
        const [freePort] = await findFreePort(8080, 8090);
        this.serverPort = freePort;
        
        console.log(`Using port: ${this.serverPort}`);
        
        // Create main window
        await this.createMainWindow();
    }

    async createMainWindow() {
        // Create the browser window
        this.mainWindow = new BrowserWindow({
            width: 1400,
            height: 1000,
            minWidth: 1200,
            minHeight: 800,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true,
                enableRemoteModule: false,
                preload: path.join(__dirname, 'preload.js'),
                webSecurity: true
            },
            icon: this.getIconPath(),
            show: false, // Don't show until ready
            titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
            backgroundColor: '#667eea' // Match app theme
        });

        // Create application menu
        this.createMenu();

        // Show loading screen
        this.showLoadingScreen();

        try {
            // Start Python backend
            await this.startPythonBackend();
            
            // Wait for server to be ready
            await this.waitForServer();
            
            // Load the main application
            await this.loadApplication();
            
            // Show window when ready
            this.mainWindow.show();
            this.mainWindow.focus();
            
        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.showErrorDialog('Initialization Failed', error.message);
        }

        // Handle window events
        this.setupWindowEvents();
    }

    getIconPath() {
        const iconName = process.platform === 'darwin' ? 'icon.icns' : 
                        process.platform === 'win32' ? 'icon.ico' : 'icon.png';
        return path.join(__dirname, 'assets', iconName);
    }

    showLoadingScreen() {
        const loadingHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {
                        margin: 0;
                        padding: 0;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        color: white;
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        height: 100vh;
                    }
                    .logo {
                        font-size: 3rem;
                        margin-bottom: 2rem;
                        animation: pulse 2s infinite;
                    }
                    .loading-text {
                        font-size: 1.2rem;
                        margin-bottom: 2rem;
                    }
                    .spinner {
                        width: 50px;
                        height: 50px;
                        border: 5px solid rgba(255,255,255,0.3);
                        border-top: 5px solid white;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                    }
                    @keyframes spin {
                        0% { transform: rotate(0deg); }
                        100% { transform: rotate(360deg); }
                    }
                    @keyframes pulse {
                        0% { opacity: 1; }
                        50% { opacity: 0.7; }
                        100% { opacity: 1; }
                    }
                </style>
            </head>
            <body>
                <div class="logo">🔍 AI Object Detection</div>
                <div class="loading-text">Starting AI Engine...</div>
                <div class="spinner"></div>
            </body>
            </html>
        `;
        
        this.mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(loadingHtml)}`);
    }

    async startPythonBackend() {
        return new Promise((resolve, reject) => {
            console.log('Starting Python backend...');
            
            // Determine Python executable path
            const pythonPath = this.getPythonExecutablePath();
            const serverScriptPath = this.getServerScriptPath();
            
            console.log('Python executable:', pythonPath);
            console.log('Server script:', serverScriptPath);
            
            // Verify files exist
            if (!fs.existsSync(serverScriptPath)) {
                reject(new Error(`Server script not found at: ${serverScriptPath}`));
                return;
            }

            // Environment variables
            const env = {
                ...process.env,
                PYTHONPATH: path.dirname(serverScriptPath),
                PORT: this.serverPort.toString(),
                ELECTRON_MODE: '1'
            };

            // Spawn Python process
            this.pythonProcess = spawn(pythonPath, [serverScriptPath], {
                stdio: ['ignore', 'pipe', 'pipe'],
                env: env,
                cwd: path.dirname(serverScriptPath)
            });

            // Handle process output
            this.pythonProcess.stdout.on('data', (data) => {
                const output = data.toString();
                console.log('Python stdout:', output);
                
                // Check if server is ready
                if (output.includes('Application startup complete') || 
                    output.includes('Uvicorn running on')) {
                    this.serverReady = true;
                    resolve();
                }
            });

            this.pythonProcess.stderr.on('data', (data) => {
                const error = data.toString();
                console.error('Python stderr:', error);
                
                // Don't reject for warnings, only for critical errors
                if (error.includes('ERROR') || error.includes('CRITICAL')) {
                    reject(new Error(`Python server error: ${error}`));
                }
            });

            this.pythonProcess.on('close', (code) => {
                console.log(`Python process exited with code ${code}`);
                if (code !== 0 && !this.isQuitting) {
                    this.showErrorDialog('Python Backend Error', 
                        `Python process exited unexpectedly with code ${code}`);
                }
            });

            this.pythonProcess.on('error', (err) => {
                console.error('Failed to start Python process:', err);
                reject(new Error(`Failed to start Python backend: ${err.message}`));
            });

            // Timeout fallback
            setTimeout(() => {
                if (!this.serverReady) {
                    console.log('Server startup timeout - checking manually...');
                    resolve(); // Let waitForServer handle the actual check
                }
            }, 15000);
        });
    }

    getPythonExecutablePath() {
        const platform = process.platform;
        
        if (isDev) {
            // Development mode - use system Python or virtual environment
            return platform === 'win32' ? 'python.exe' : 'python3';
        } else {
            // Production mode - use system Python (user must have Python installed)
            switch (platform) {
                case 'win32':
                    return 'python.exe';
                case 'darwin':
                case 'linux':
                    return 'python3';
                default:
                    return 'python3';
            }
        }
    }

    getServerScriptPath() {
        if (isDev) {
            return path.join(__dirname, 'python_backend', 'server.py');
        } else {
            // In production, extraFiles are placed at the app directory level
            return path.join(path.dirname(process.execPath), 'python_backend', 'server.py');
        }
    }

    async waitForServer() {
        const maxAttempts = 30;
        let attempts = 0;
        
        return new Promise((resolve, reject) => {
            const checkServer = async () => {
                attempts++;
                
                try {
                    const fetch = (await import('node-fetch')).default;
                    const response = await fetch(`http://127.0.0.1:${this.serverPort}/health`, {
                        timeout: 2000
                    });
                    
                    if (response.ok) {
                        console.log('Server health check passed');
                        resolve();
                    } else {
                        throw new Error(`Server returned status: ${response.status}`);
                    }
                } catch (error) {
                    if (attempts >= maxAttempts) {
                        reject(new Error(`Server failed to start after ${maxAttempts} attempts: ${error.message}`));
                    } else {
                        setTimeout(checkServer, 1000);
                    }
                }
            };
            
            checkServer();
        });
    }

    async loadApplication() {
        const appUrl = `http://127.0.0.1:${this.serverPort}`;
        console.log('Loading application from:', appUrl);
        
        await this.mainWindow.loadURL(appUrl);
        
        // Inject desktop-specific code
        this.mainWindow.webContents.executeJavaScript(`
            // Set desktop environment flag
            window.ELECTRON_MODE = true;
            window.SERVER_PORT = ${this.serverPort};
            
            // Load desktop integration
            if (typeof window.electronAPI !== 'undefined') {
                console.log('Desktop environment detected');
            }
        `);
    }

    setupWindowEvents() {
        // Window closed event
        this.mainWindow.on('closed', () => {
            console.log('Main window closed');
            this.mainWindow = null;
        });

        // Window ready to show
        this.mainWindow.once('ready-to-show', () => {
            console.log('Window ready to show');
            
            if (isDev) {
                // Open DevTools in development
                this.mainWindow.webContents.openDevTools();
            }
        });

        // Handle external links
        this.mainWindow.webContents.setWindowOpenHandler(({ url }) => {
            shell.openExternal(url);
            return { action: 'deny' };
        });

        // Prevent navigation to external URLs
        this.mainWindow.webContents.on('will-navigate', (event, navigationUrl) => {
            const parsedUrl = new URL(navigationUrl);
            const currentUrl = new URL(this.mainWindow.webContents.getURL());
            
            if (parsedUrl.origin !== currentUrl.origin) {
                event.preventDefault();
                shell.openExternal(navigationUrl);
            }
        });
    }

    createMenu() {
        const template = [
            {
                label: 'File',
                submenu: [
                    {
                        label: 'New Session',
                        accelerator: 'CmdOrCtrl+N',
                        click: () => {
                            this.mainWindow.webContents.send('menu-action', 'new-session');
                        }
                    },
                    {
                        label: 'Export Results',
                        accelerator: 'CmdOrCtrl+E',
                        click: () => {
                            this.mainWindow.webContents.send('menu-action', 'export-results');
                        }
                    },
                    { type: 'separator' },
                    {
                        label: 'Quit',
                        accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                        click: () => {
                            this.quit();
                        }
                    }
                ]
            },
            {
                label: 'Detection',
                submenu: [
                    {
                        label: 'Image Comparison',
                        accelerator: 'CmdOrCtrl+1',
                        click: () => {
                            this.mainWindow.webContents.send('menu-action', 'switch-mode', 'comparison');
                        }
                    },
                    {
                        label: 'Real-time Video',
                        accelerator: 'CmdOrCtrl+2',
                        click: () => {
                            this.mainWindow.webContents.send('menu-action', 'switch-mode', 'video');
                        }
                    },
                    {
                        label: 'Tracking Dashboard',
                        accelerator: 'CmdOrCtrl+3',
                        click: () => {
                            this.mainWindow.webContents.send('menu-action', 'switch-mode', 'tracking');
                        }
                    },
                    {
                        label: 'Live Monitor',
                        accelerator: 'CmdOrCtrl+4',
                        click: () => {
                            this.mainWindow.webContents.send('menu-action', 'switch-mode', 'live');
                        }
                    }
                ]
            },
            {
                label: 'View',
                submenu: [
                    { role: 'reload' },
                    { role: 'forceReload' },
                    { role: 'toggleDevTools' },
                    { type: 'separator' },
                    { role: 'resetZoom' },
                    { role: 'zoomIn' },
                    { role: 'zoomOut' },
                    { type: 'separator' },
                    { role: 'togglefullscreen' }
                ]
            },
            {
                label: 'Help',
                submenu: [
                    {
                        label: 'About',
                        click: () => {
                            this.showAboutDialog();
                        }
                    }
                ]
            }
        ];

        const menu = Menu.buildFromTemplate(template);
        Menu.setApplicationMenu(menu);
    }

    showAboutDialog() {
        dialog.showMessageBox(this.mainWindow, {
            type: 'info',
            title: 'About Object Detection PoC',
            message: 'Object Detection PoC',
            detail: `Version: ${app.getVersion()}\nAI-powered object detection desktop application\nBuilt with Electron and YOLO`,
            buttons: ['OK']
        });
    }

    showErrorDialog(title, message) {
        dialog.showErrorBox(title, message);
    }

    stopPythonBackend() {
        if (this.pythonProcess) {
            console.log('Stopping Python backend...');
            
            // Try graceful shutdown first
            this.pythonProcess.kill('SIGTERM');
            
            // Force kill after timeout
            setTimeout(() => {
                if (this.pythonProcess) {
                    this.pythonProcess.kill('SIGKILL');
                    this.pythonProcess = null;
                }
            }, 5000);
        }
    }

    quit() {
        this.isQuitting = true;
        this.stopPythonBackend();
        app.quit();
    }
}

// Initialize the application
const odApp = new ObjectDetectionElectronApp();

// App event handlers
app.whenReady().then(() => {
    odApp.initialize();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            odApp.initialize();
        }
    });
});

app.on('window-all-closed', () => {
    odApp.stopPythonBackend();
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('before-quit', () => {
    odApp.isQuitting = true;
    odApp.stopPythonBackend();
});

// IPC handlers
ipcMain.handle('get-app-version', () => {
    return app.getVersion();
});

ipcMain.handle('get-server-port', () => {
    return odApp.serverPort;
});

ipcMain.handle('show-save-dialog', async (event, options = {}) => {
    const result = await dialog.showSaveDialog(odApp.mainWindow, {
        filters: [
            { name: 'JSON Files', extensions: ['json'] },
            { name: 'Text Files', extensions: ['txt'] },
            { name: 'All Files', extensions: ['*'] }
        ],
        ...options
    });
    return result;
});

ipcMain.handle('show-open-dialog', async (event, options = {}) => {
    const result = await dialog.showOpenDialog(odApp.mainWindow, {
        filters: [
            { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'bmp', 'gif'] },
            { name: 'All Files', extensions: ['*'] }
        ],
        properties: ['openFile'],
        ...options
    });
    return result;
});

ipcMain.handle('open-external', (event, url) => {
    return shell.openExternal(url);
});

ipcMain.handle('show-notification', (event, title, body) => {
    // Handle native notifications
    return new Promise((resolve) => {
        const notification = new Notification({
            title: title,
            body: body,
            icon: odApp.getIconPath()
        });
        
        notification.on('click', () => {
            if (odApp.mainWindow) {
                odApp.mainWindow.focus();
            }
        });
        
        notification.show();
        resolve();
    });
});

// Optimize for performance
app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors');
app.commandLine.appendSwitch('max-old-space-size', '4096');

console.log('Object Detection Electron App starting...');
