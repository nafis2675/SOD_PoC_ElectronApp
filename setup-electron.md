# Object Detection PoC - Electron Setup Instructions

## 🚀 Quick Start Guide

Follow these steps to convert your existing Object Detection web app to an Electron desktop application.

### Prerequisites

- **Node.js 18+** installed
- **Python 3.9+** with pip
- **Git** (optional, for version control)
- Your existing Object Detection PoC files

### Step 1: Install Node.js Dependencies

```bash
# Install Node.js dependencies
npm install

# Verify installation
npm list electron
```

### Step 2: Setup Python Environment

```bash
# Create Python virtual environment
python -m venv python_backend/python_env

# Activate virtual environment
# On Windows:
python_backend\python_env\Scripts\activate
# On macOS/Linux:
source python_backend/python_env/bin/activate

# Install Python dependencies
pip install -r python_backend/requirements.txt
```

### Step 3: Copy Your Existing Files

Copy your current web application files into the new structure:

```
Your Current Files → New Electron Structure
├── app.py → python_backend/app.py
├── static/ → python_backend/static/
├── templates/ → python_backend/templates/
└── yolo11x.pt → python_backend/yolo11x.pt (or root directory)
```

**Detailed Copy Instructions:**

```bash
# Copy your existing files (adjust paths as needed)
cp /path/to/your/current/app.py python_backend/
cp -r /path/to/your/current/static python_backend/
cp -r /path/to/your/current/templates python_backend/
cp /path/to/your/current/yolo11x.pt python_backend/

# Verify files are copied correctly
ls -la python_backend/
```

### Step 4: Integrate Desktop Features

Add the desktop integration script to your existing frontend:

```bash
# The desktop-integration.js should already be in:
# python_backend/static/js/desktop-integration.js

# Add to your main HTML templates (index.html, landing.html, etc.):
# <script src="/static/js/desktop-integration.js"></script>
```

### Step 5: Create Application Icons

Create icon files for different platforms:

```bash
# Create assets directory
mkdir assets

# Add your icon files:
# assets/icon.ico (Windows, 256x256)
# assets/icon.icns (macOS, 512x512)
# assets/icon.png (Linux, 512x512)
```

### Step 6: Test the Application

```bash
# Test Python backend first
cd python_backend
python server.py

# In another terminal, test Electron
npm run dev
```

### Step 7: Build for Distribution

```bash
# Build for current platform
npm run build

# Build for specific platforms
npm run build-win     # Windows
npm run build-mac     # macOS  
npm run build-linux   # Linux

# Built applications will be in the 'dist' directory
```

## 📁 Complete Directory Structure

After setup, your project should look like this:

```
od-poc-electron/
├── main.js                     # Electron main process
├── preload.js                  # Preload script
├── package.json                # Node.js configuration
├── setup-electron.md           # This file
├── assets/                     # Application icons
│   ├── icon.ico
│   ├── icon.icns
│   └── icon.png
├── python_backend/             # Python server
│   ├── server.py               # Server startup script
│   ├── app.py                  # Your original FastAPI app
│   ├── app_electron.py         # Desktop-optimized FastAPI app
│   ├── requirements.txt        # Python dependencies
│   ├── yolo11x.pt             # YOLO model file
│   ├── python_env/            # Python virtual environment
│   ├── static/                # Web assets
│   │   ├── css/
│   │   │   └── style.css      # Your existing styles
│   │   └── js/
│   │       ├── app.js         # Your existing JavaScript
│   │       ├── translations.js # Your existing translations
│   │       └── desktop-integration.js # New desktop features
│   └── templates/             # HTML templates
│       ├── index.html         # Your existing templates
│       ├── landing.html
│       ├── tracking_dashboard.html
│       ├── live_tracking.html
│       └── network_access.html
└── dist/                      # Built applications (after build)
```

## 🔧 Configuration Options

### Python Backend Modifications

If you need to modify the original `app.py`, here are the key integration points:

1. **Add Electron detection:**
```python
ELECTRON_MODE = os.getenv('ELECTRON_MODE', '0') == '1'
```

2. **Update CORS settings:**
```python
if ELECTRON_MODE:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://127.0.0.1:*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
```

3. **Modify template responses:**
```python
return templates.TemplateResponse("your_template.html", {
    "request": request,
    "desktop_mode": ELECTRON_MODE
})
```

### Frontend Integration

Add this to your main HTML templates:

```html
<!-- Add before closing </body> tag -->
<script src="/static/js/desktop-integration.js"></script>
<script>
  // Detect desktop mode
  if (window.electronAPI?.isElectron) {
    document.body.classList.add('desktop-mode');
    console.log('Running in desktop mode');
  }
</script>
```

## 🚨 Troubleshooting

### Common Issues

1. **Python dependencies not found:**
```bash
# Ensure virtual environment is activated
source python_backend/python_env/bin/activate  # macOS/Linux
python_backend\python_env\Scripts\activate     # Windows

# Reinstall dependencies
pip install -r python_backend/requirements.txt
```

2. **YOLO model not found:**
```bash
# Verify model file location
ls -la python_backend/yolo11x.pt
ls -la yolo11x.pt

# If missing, download again or check path
```

3. **Port conflicts:**
```bash
# Find and kill processes using port 8080
# Windows:
netstat -ano | findstr :8080
taskkill /F /PID <PID>

# macOS/Linux:
lsof -ti:8080 | xargs kill -9
```

4. **WebSocket connection issues:**
- Ensure firewall allows local connections
- Check that port 8080 is available
- Verify WebSocket URL in browser console

5. **Build failures:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules
npm install

# Clear Python cache
find . -name "__pycache__" -type d -exec rm -rf {} +
```

### Development vs Production

**Development Mode:**
```bash
npm run dev  # Includes DevTools and hot reload
```

**Production Mode:**
```bash
npm start    # Optimized for end users
```

### Performance Optimization

1. **Reduce model size** (if needed):
   - Use YOLOv8n.pt instead of yolo11x.pt for faster loading
   - Consider model quantization

2. **Optimize Python startup:**
   - Pre-compile Python files
   - Use faster JSON serialization

3. **Memory management:**
   - Monitor memory usage with Task Manager/Activity Monitor
   - Implement periodic cleanup in your code

## 🎯 Next Steps

1. **Test thoroughly** on your target platforms
2. **Customize icons** and branding
3. **Add auto-updater** for production deployment
4. **Create installer** with electron-builder
5. **Consider code signing** for distribution

## 📚 Additional Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Electron Builder](https://www.electron.build/)
- [YOLO Ultralytics](https://docs.ultralytics.com/)

## 🆘 Need Help?

If you encounter issues:

1. Check the console output in both Electron and Python
2. Verify all file paths are correct
3. Ensure all dependencies are installed
4. Test the Python backend independently first
5. Check network connectivity and firewall settings