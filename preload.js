const { contextBridge, ipcRenderer } = require('electron');

console.log('Preload script loading...');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // App information
    isElectron: true,
    platform: process.platform,
    getAppVersion: () => ipcRenderer.invoke('get-app-version'),
    getServerPort: () => ipcRenderer.invoke('get-server-port'),

    // File operations
    showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
    showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),
    openExternal: (url) => ipcRenderer.invoke('open-external', url),

    // Notifications
    showNotification: (title, body) => ipcRenderer.invoke('show-notification', title, body),

    // Menu events
    onMenuAction: (callback) => {
        ipcRenderer.on('menu-action', (event, action, ...args) => {
            callback(action, ...args);
        });
    },

    // Remove menu event listener
    removeMenuActionListener: () => {
        ipcRenderer.removeAllListeners('menu-action');
    }
});

// Desktop environment utilities
contextBridge.exposeInMainWorld('desktopEnvironment', {
    addDesktopStyles: () => {
        const style = document.createElement('style');
        style.id = 'electron-desktop-styles';
        style.textContent = `
            /* Desktop-specific styles */
            body {
                -webkit-app-region: no-drag;
                user-select: text;
                overflow-x: hidden; /* Prevent horizontal scrolling */
            }
            
            /* Make header draggable (title bar replacement) */
            .header {
                -webkit-app-region: drag;
            }
            
            /* Make buttons and interactive elements non-draggable */
            .header button,
            .header a,
            .header input,
            .header select,
            .language-toggle {
                -webkit-app-region: no-drag;
            }
            
            /* Custom scrollbar styles for desktop */
            ::-webkit-scrollbar {
                width: 12px;
                height: 12px;
            }
            
            ::-webkit-scrollbar-track {
                background: #f1f1f1;
                border-radius: 6px;
            }
            
            ::-webkit-scrollbar-thumb {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 6px;
            }
            
            ::-webkit-scrollbar-thumb:hover {
                background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
            }
            
            ::-webkit-scrollbar-corner {
                background: #f1f1f1;
            }
            
            /* Desktop-optimized modal styles */
            .modal {
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
            }
            
            .modal-content {
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                border: 1px solid rgba(255, 255, 255, 0.2);
            }
            
            /* Hide network access related elements in desktop mode */
            .network-info,
            .network-link,
            a[href="/network-access"],
            a[href*="network"] {
                display: none !important;
            }
            
            /* Desktop-optimized button styles */
            .btn, .input-button, .mode-select-btn {
                transition: all 0.2s ease;
            }
            
            .btn:hover, .input-button:hover, .mode-select-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            }
            
            /* Desktop toast notifications */
            .toast-container {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 10000;
                pointer-events: none;
            }
            
            .toast {
                pointer-events: auto;
                margin-bottom: 10px;
                min-width: 300px;
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 255, 255, 0.2);
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            }
            
            /* Desktop-optimized video canvas */
            #video-canvas {
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
            }
            
            /* Improve readability */
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', sans-serif;
                -webkit-font-smoothing: antialiased;
                -moz-osx-font-smoothing: grayscale;
            }
        `;
        
        // Remove existing desktop styles
        const existingStyle = document.getElementById('electron-desktop-styles');
        if (existingStyle) {
            existingStyle.remove();
        }
        
        document.head.appendChild(style);
        console.log('Desktop styles applied');
    },

    hideNetworkFeatures: () => {
        // Hide elements related to network access
        const networkElements = document.querySelectorAll(`
            .network-info,
            .network-link,
            a[href="/network-access"],
            a[href*="network"]
        `);
        
        networkElements.forEach(element => {
            if (element) {
                element.style.display = 'none';
            }
        });
        
        console.log('Network features hidden for desktop mode');
    },

    optimizeForDesktop: () => {
        // Apply desktop-specific optimizations
        document.addEventListener('DOMContentLoaded', () => {
            // Request notification permission
            if ('Notification' in window && Notification.permission === 'default') {
                Notification.requestPermission().then(permission => {
                    console.log('Notification permission:', permission);
                });
            }
            
            // Disable context menu in production
            if (!window.location.href.includes('localhost')) {
                document.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                });
            }
            
            // Handle keyboard shortcuts
            document.addEventListener('keydown', (e) => {
                // Prevent default browser shortcuts that don't make sense in desktop app
                if (e.ctrlKey || e.metaKey) {
                    switch (e.key) {
                        case 'r': // Refresh
                        case 'R':
                            if (!e.shiftKey) {
                                e.preventDefault();
                                location.reload();
                            }
                            break;
                        case 'w': // Close tab (not applicable)
                        case 'W':
                        case 't': // New tab (not applicable)
                        case 'T':
                            e.preventDefault();
                            break;
                    }
                }
            });
        });
    }
});

// Native file operations helper
contextBridge.exposeInMainWorld('nativeFiles', {
    saveFile: async (filename, content, type = 'text/plain') => {
        try {
            const result = await ipcRenderer.invoke('show-save-dialog', {
                defaultPath: filename,
                filters: [
                    { name: 'Text Files', extensions: ['txt'] },
                    { name: 'JSON Files', extensions: ['json'] },
                    { name: 'All Files', extensions: ['*'] }
                ]
            });

            if (!result.canceled && result.filePath) {
                // For now, fall back to blob download
                // In a full implementation, you'd use Node.js fs via IPC
                const blob = new Blob([content], { type });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = result.filePath.split(/[\\/]/).pop() || filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                
                return true;
            }
            return false;
        } catch (error) {
            console.error('Save file error:', error);
            return false;
        }
    },

    openFile: async (accept = 'image/*') => {
        try {
            const result = await ipcRenderer.invoke('show-open-dialog', {
                properties: ['openFile'],
                filters: accept.includes('image') ? [
                    { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'bmp', 'gif', 'webp'] },
                    { name: 'All Files', extensions: ['*'] }
                ] : [
                    { name: 'All Files', extensions: ['*'] }
                ]
            });

            return result;
        } catch (error) {
            console.error('Open file error:', error);
            return null;
        }
    }
});

// Enhanced notification system
contextBridge.exposeInMainWorld('desktopNotifications', {
    show: async (title, body, options = {}) => {
        try {
            // Use native Electron notification
            await ipcRenderer.invoke('show-notification', title, body);
            
            // Also show in-app notification if the function exists
            if (window.app && typeof window.app.showToast === 'function') {
                window.app.showToast(body, options.type || 'info');
            }
            
            return true;
        } catch (error) {
            console.error('Notification error:', error);
            
            // Fallback to web notification
            if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(title, {
                    body,
                    icon: options.icon || '/static/favicon.ico'
                });
                return true;
            }
            
            return false;
        }
    }
});

// Performance monitoring for desktop
contextBridge.exposeInMainWorld('desktopPerformance', {
    monitor: () => {
        if (typeof performance !== 'undefined' && performance.mark) {
            // Mark key performance points
            const observer = new PerformanceObserver((list) => {
                list.getEntries().forEach((entry) => {
                    if (entry.entryType === 'measure') {
                        console.log(`Performance: ${entry.name} took ${entry.duration}ms`);
                    }
                });
            });
            
            observer.observe({ entryTypes: ['measure'] });
            
            // Mark initial load
            performance.mark('electron-app-start');
            
            window.addEventListener('load', () => {
                performance.mark('electron-app-loaded');
                performance.measure('electron-app-startup', 'electron-app-start', 'electron-app-loaded');
            });
        }
    }
});

// Initialize desktop optimizations
window.addEventListener('DOMContentLoaded', () => {
    console.log('Preload: DOM Content Loaded');
    
    // Apply desktop environment optimizations
    if (window.desktopEnvironment) {
        window.desktopEnvironment.addDesktopStyles();
        window.desktopEnvironment.hideNetworkFeatures();
        window.desktopEnvironment.optimizeForDesktop();
    }
    
    // Start performance monitoring
    if (window.desktopPerformance) {
        window.desktopPerformance.monitor();
    }
});

console.log('Preload script loaded successfully');
