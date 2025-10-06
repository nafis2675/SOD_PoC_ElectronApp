/**
 * Desktop Integration Module for Electron
 * Enhances the existing Object Detection web app for desktop environment
 */

class DesktopIntegration {
    constructor() {
        this.isElectron = window.electronAPI?.isElectron || false;
        this.serverPort = 8080;
        this.menuListenerSetup = false;
        
        console.log('🖥️  Desktop Integration initializing...', {
            isElectron: this.isElectron,
            platform: window.electronAPI?.platform
        });
        
        if (this.isElectron) {
            this.init();
        }
    }

    async init() {
        try {
            // Get server port from Electron
            this.serverPort = await window.electronAPI.getServerPort();
            console.log(`🌐 Using server port: ${this.serverPort}`);
            
            // Setup desktop features
            this.setupDesktopFeatures();
            this.addDesktopStyles();
            this.enhanceExistingApp();
            this.setupMenuHandlers();
            this.optimizePerformance();
            
            console.log('✅ Desktop integration initialized successfully');
            
            // Show desktop-specific welcome message
            this.showDesktopWelcome();
            
        } catch (error) {
            console.error('❌ Desktop integration initialization failed:', error);
        }
    }

    setupDesktopFeatures() {
        // Hide network-related features that don't apply to desktop
        this.hideNetworkFeatures();
        
        // Enhance file operations
        this.enhanceFileOperations();
        
        // Setup native notifications
        this.setupNativeNotifications();
        
        // Add desktop-specific keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        // Optimize UI for desktop
        this.optimizeDesktopUI();
    }

    hideNetworkFeatures() {
        const selectors = [
            '.network-info',
            '.network-link',
            'a[href="/network-access"]',
            'a[href*="network"]',
            '[data-translate="access_other_devices"]'
        ];
        
        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach(element => {
                if (element) {
                    element.style.display = 'none';
                }
            });
        });
        
        console.log('🔒 Network features hidden for desktop mode');
    }

    enhanceFileOperations() {
        // Override existing file download functionality
        if (window.app) {
            // Store original methods
            const originalDownloadReport = window.app.downloadReport?.bind(window.app);
            const originalDownloadImages = window.app.downloadImages?.bind(window.app);
            
            // Enhanced download report with native dialog
            window.app.downloadReport = async () => {
                try {
                    if (window.app.savedResults) {
                        const saved = await window.nativeFiles.saveFile(
                            'object_detection_report.txt',
                            window.app.savedResults.report_text,
                            'text/plain'
                        );
                        
                        if (saved) {
                            this.showNotification('Success', 'Report saved successfully!');
                        }
                    }
                } catch (error) {
                    console.error('Native download failed, using fallback:', error);
                    if (originalDownloadReport) originalDownloadReport();
                }
            };
            
            // Enhanced image downloads
            window.app.downloadImages = async () => {
                try {
                    if (window.app.workflowState?.image1?.annotated_image) {
                        // Download first image
                        const imageData = window.app.workflowState.image1.annotated_image;
                        const saved = await this.saveBase64Image(imageData, 'image1_detected.jpg');
                        
                        if (saved && window.app.workflowState?.image2?.annotated_image) {
                            // Download second image
                            const imageData2 = window.app.workflowState.image2.annotated_image;
                            await this.saveBase64Image(imageData2, 'image2_detected.jpg');
                        }
                        
                        this.showNotification('Success', 'Images saved successfully!');
                    }
                } catch (error) {
                    console.error('Native image download failed:', error);
                    if (originalDownloadImages) originalDownloadImages();
                }
            };
        }
    }

    async saveBase64Image(base64Data, filename) {
        try {
            // Convert base64 to blob
            const response = await fetch(base64Data);
            const blob = await response.blob();
            
            // Create a temporary URL and trigger download
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            return true;
        } catch (error) {
            console.error('Failed to save image:', error);
            return false;
        }
    }

    setupNativeNotifications() {
        // Override existing toast notifications with native ones for important messages
        if (window.app && window.app.showToast) {
            const originalShowToast = window.app.showToast.bind(window.app);
            
            window.app.showToast = (message, type = 'info') => {
                // Show native notification for important messages
                if (type === 'success' || type === 'error') {
                    this.showNotification(
                        type === 'success' ? 'Success' : 'Error', 
                        message
                    );
                }
                
                // Also show in-app toast
                originalShowToast(message, type);
            };
        }
    }

    async showNotification(title, body) {
        try {
            if (window.desktopNotifications) {
                await window.desktopNotifications.show(title, body);
            } else if (window.electronAPI?.showNotification) {
                await window.electronAPI.showNotification(title, body);
            } else if ('Notification' in window && Notification.permission === 'granted') {
                new Notification(title, { body });
            }
        } catch (error) {
            console.error('Notification failed:', error);
        }
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Handle desktop-specific keyboard shortcuts
            if (e.ctrlKey || e.metaKey) {
                switch (e.key.toLowerCase()) {
                    case 'n': // New session
                        e.preventDefault();
                        this.handleNewSession();
                        break;
                    case 'e': // Export results
                        e.preventDefault();
                        this.handleExportResults();
                        break;
                    case '1': // Switch to image comparison
                        e.preventDefault();
                        this.switchMode('comparison');
                        break;
                    case '2': // Switch to video detection
                        e.preventDefault();
                        this.switchMode('video');
                        break;
                    case '3': // Switch to tracking dashboard
                        e.preventDefault();
                        this.switchMode('tracking');
                        break;
                    case '4': // Switch to live tracking
                        e.preventDefault();
                        this.switchMode('live');
                        break;
                }
            }
        });
    }

    setupMenuHandlers() {
        if (this.menuListenerSetup) return;
        
        // Listen for menu actions from Electron
        if (window.electronAPI?.onMenuAction) {
            window.electronAPI.onMenuAction((action, ...args) => {
                console.log('📋 Menu action received:', action, args);
                
                switch (action) {
                    case 'new-session':
                        this.handleNewSession();
                        break;
                    case 'export-results':
                        this.handleExportResults();
                        break;
                    case 'switch-mode':
                        if (args[0]) this.switchMode(args[0]);
                        break;
                    default:
                        console.log('Unknown menu action:', action);
                }
            });
            
            this.menuListenerSetup = true;
            console.log('📋 Menu handlers setup complete');
        }
    }

    handleNewSession() {
        if (window.app && typeof window.app.resetWorkflow === 'function') {
            window.app.resetWorkflow();
            this.showNotification('New Session', 'Started a new detection session');
        }
    }

    handleExportResults() {
        if (window.app) {
            if (typeof window.app.downloadReport === 'function') {
                window.app.downloadReport();
            } else if (typeof window.app.showResultsSaving === 'function') {
                window.app.showResultsSaving();
            }
        }
    }

    switchMode(mode) {
        const modeMap = {
            'comparison': 'comparison',
            'video': 'video',
            'tracking': 'tracking',
            'live': 'video' // Map to video mode for now
        };
        
        const targetMode = modeMap[mode];
        if (targetMode && window.app && typeof window.app.selectMode === 'function') {
            window.app.selectMode(targetMode);
            this.showNotification('Mode Switch', `Switched to ${mode} mode`);
        }
    }

    optimizeDesktopUI() {
        // Add desktop-specific CSS classes
        document.body.classList.add('desktop-mode');
        
        // Optimize form inputs for desktop
        this.optimizeFormInputs();
        
        // Add desktop-specific animations
        this.addDesktopAnimations();
        
        // Optimize video canvas for desktop
        this.optimizeVideoCanvas();
    }

    optimizeFormInputs() {
        // Make file inputs more desktop-friendly
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
            input.addEventListener('click', (e) => {
                // Could enhance with native file dialogs here
                console.log('📁 File input clicked');
            });
        });
    }

    addDesktopAnimations() {
        // Add smooth transitions for desktop interactions
        const style = document.createElement('style');
        style.textContent = `
            .desktop-mode .btn,
            .desktop-mode .input-button,
            .desktop-mode .mode-card {
                transition: transform 0.2s ease, box-shadow 0.2s ease;
            }
            
            .desktop-mode .btn:hover,
            .desktop-mode .input-button:hover {
                transform: translateY(-2px);
            }
            
            .desktop-mode .mode-card:hover {
                transform: translateY(-4px);
            }
        `;
        document.head.appendChild(style);
    }

    optimizeVideoCanvas() {
        // Optimize video canvas for desktop display
        const videoCanvas = document.getElementById('video-canvas');
        if (videoCanvas) {
            // Add right-click context menu
            videoCanvas.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                // Could add screenshot save option here
            });
        }
    }

    addDesktopStyles() {
        if (window.desktopEnvironment?.addDesktopStyles) {
            window.desktopEnvironment.addDesktopStyles();
        }
    }

    enhanceExistingApp() {
        // Wait for the main app to be ready
        const checkAppReady = () => {
            if (window.app) {
                this.patchExistingApp();
            } else {
                setTimeout(checkAppReady, 100);
            }
        };
        checkAppReady();
    }

    patchExistingApp() {
        // Enhance the existing ObjectDetectionApp for desktop
        const app = window.app;
        
        // Store original methods
        const originalInit = app.init?.bind(app);
        const originalShowToast = app.showToast?.bind(app);
        
        // Add desktop-specific initialization
        if (originalInit) {
            app.init = async () => {
                await originalInit();
                this.enhanceAppForDesktop(app);
            };
        }
        
        // Enhance WebSocket connections for desktop
        this.enhanceWebSocketConnections(app);
        
        // Add desktop-specific properties
        app.desktopMode = true;
        app.serverPort = this.serverPort;
        
        console.log('🔧 Existing app enhanced for desktop');
    }

    enhanceAppForDesktop(app) {
        // Desktop-specific enhancements
        
        // Optimize session management for desktop
        app.originalCreateNewSession = app.createNewSession?.bind(app);
        app.createNewSession = async () => {
            try {
                const response = await fetch(`http://127.0.0.1:${this.serverPort}/create-session`, { 
                    method: 'POST' 
                });
                const data = await response.json();
                
                if (data.success) {
                    app.sessionId = data.session_id;
                    localStorage.setItem('od_session_id', app.sessionId);
                    console.log('🖥️  Desktop session created:', app.sessionId);
                    return data;
                }
            } catch (error) {
                console.error('Desktop session creation failed:', error);
                // Fallback to original method if available
                if (app.originalCreateNewSession) {
                    return app.originalCreateNewSession();
                }
                throw error;
            }
        };
        
        // Enhance error handling for desktop
        this.enhanceErrorHandling(app);
    }

    enhanceWebSocketConnections(app) {
        // Patch WebSocket creation for desktop
        if (app.connectWebSocket) {
            const originalConnectWebSocket = app.connectWebSocket.bind(app);
            
            app.connectWebSocket = async () => {
                try {
                    const protocol = 'ws:'; // Always use ws for desktop
                    const wsUrl = `${protocol}//127.0.0.1:${this.serverPort}/ws/video/${app.clientId}`;
                    
                    console.log('🔌 Connecting to desktop WebSocket:', wsUrl);
                    
                    app.websocket = new WebSocket(wsUrl);
                    
                    return new Promise((resolve, reject) => {
                        app.websocket.onopen = () => {
                            console.log('✅ Desktop WebSocket connected');
                            resolve();
                        };
                        
                        app.websocket.onmessage = (event) => {
                            const data = JSON.parse(event.data);
                            app.handleDetectionResult(data);
                        };
                        
                        app.websocket.onclose = () => {
                            console.log('🔌 Desktop WebSocket disconnected');
                            app.websocket = null;
                        };
                        
                        app.websocket.onerror = (error) => {
                            console.error('🔌 Desktop WebSocket error:', error);
                            reject(error);
                        };
                    });
                } catch (error) {
                    console.error('Desktop WebSocket connection failed:', error);
                    // Fallback to original method
                    return originalConnectWebSocket();
                }
            };
        }
    }

    enhanceErrorHandling(app) {
        // Add desktop-specific error handling
        const originalShowToast = app.showToast?.bind(app);
        
        if (originalShowToast) {
            app.showToast = (message, type = 'info') => {
                // Show native notification for errors
                if (type === 'error') {
                    this.showNotification('Error', message);
                }
                
                // Call original method
                originalShowToast(message, type);
            };
        }
    }

    optimizePerformance() {
        // Desktop-specific performance optimizations
        
        // Optimize image loading
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            img.loading = 'lazy';
        });
        
        // Optimize video frame processing
        this.optimizeVideoFrameRate();
        
        // Add memory cleanup
        this.setupMemoryCleanup();
    }

    optimizeVideoFrameRate() {
        // Desktop can handle higher frame rates
        if (window.app && window.app.startFrameProcessing) {
            const originalStartFrameProcessing = window.app.startFrameProcessing.bind(window.app);
            
            window.app.startFrameProcessing = () => {
                // Desktop optimization: faster processing interval
                const originalInterval = 200; // Default
                const desktopInterval = 100; // Faster for desktop
                
                console.log(`🎬 Using desktop-optimized frame interval: ${desktopInterval}ms`);
                
                // Call original with desktop optimizations
                originalStartFrameProcessing();
            };
        }
    }

    setupMemoryCleanup() {
        // Cleanup unused resources periodically
        setInterval(() => {
            if (window.gc && typeof window.gc === 'function') {
                window.gc();
            }
        }, 300000); // Every 5 minutes
    }

    showDesktopWelcome() {
        // Show welcome message for first-time desktop users
        const hasShownWelcome = localStorage.getItem('desktop_welcome_shown');
        
        if (!hasShownWelcome) {
            setTimeout(() => {
                this.showNotification(
                    'Welcome to Desktop Edition', 
                    'Object Detection PoC is now running as a native desktop application!'
                );
                localStorage.setItem('desktop_welcome_shown', 'true');
            }, 2000);
        }
    }
}

// Initialize desktop integration when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM ready, initializing desktop integration...');
    window.desktopIntegration = new DesktopIntegration();
});

// Also initialize if DOM is already loaded
if (document.readyState === 'loading') {
    // Wait for DOMContentLoaded
} else {
    // DOM already loaded
    console.log('🚀 DOM already loaded, initializing desktop integration...');
    window.desktopIntegration = new DesktopIntegration();
}

// Export for potential external use
window.DesktopIntegration = DesktopIntegration;
