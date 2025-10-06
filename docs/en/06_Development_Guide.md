# Development Guide - Object Detection PoC Electron

## 🚀 Getting Started with Development

This guide provides comprehensive instructions for setting up a development environment, understanding the codebase, contributing to the project, and following best practices for the Object Detection PoC Electron application.

## 📋 Development Prerequisites

### Required Tools
- **Node.js**: Version 16.0.0 or higher
- **Python**: Version 3.8 or higher
- **Git**: Version control
- **Code Editor**: VS Code, WebStorm, or similar
- **Terminal**: Command line interface

### Recommended Tools
- **Docker**: For containerized development
- **Postman**: API testing
- **Chrome DevTools**: Browser debugging
- **GitHub Desktop**: Git GUI (optional)

## 🏗️ Development Environment Setup

### Step 1: Clone the Repository
```bash
# Clone the repository
git clone <repository-url>
cd OD_PoC_Electron

# Checkout development branch (if applicable)
git checkout develop
```

### Step 2: Install Dependencies
```bash
# Install Node.js dependencies
npm install

# Set up Python environment
cd python_backend
python -m venv python_env

# Activate virtual environment
# Windows
python_env\Scripts\activate
# macOS/Linux
source python_env/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Return to root directory
cd ..
```

### Step 3: Development Configuration
```bash
# Create development environment file
cp .env.example .env

# Edit development settings
nano .env
```

### Step 4: Start Development Server
```bash
# Start in development mode
npm run dev

# Or start Python backend separately
cd python_backend
python app.py
```

## 📁 Project Structure

### Root Directory Structure
```
OD_PoC_Electron/
├── docs/                    # Documentation
├── assets/                  # Application assets
├── python_backend/          # Python backend
├── templates/               # HTML templates
├── static/                  # Static files
├── main.js                  # Electron main process
├── preload.js              # Electron preload script
├── package.json            # Node.js dependencies
├── requirements.txt        # Python dependencies
└── README.md              # Project overview
```

### Python Backend Structure
```
python_backend/
├── app.py                  # Main FastAPI application
├── server.py              # Server startup script
├── requirements.txt       # Python dependencies
├── python_env/           # Virtual environment
├── static/               # Static files
├── templates/            # HTML templates
└── yolo11x.pt           # YOLO model file
```

### Frontend Structure
```
templates/
├── landing.html          # Landing page
├── index.html           # Main detection interface
├── live_tracking.html   # Real-time video processing
├── tracking_dashboard.html # Analytics dashboard
└── network_access.html  # Network sharing interface

static/
├── css/
│   └── style.css        # Main stylesheet
└── js/
    ├── app.js           # Main application logic
    └── translations.js  # Internationalization
```

## 🔧 Development Workflow

### 1. Feature Development

#### Creating a New Feature
```bash
# Create feature branch
git checkout -b feature/new-feature-name

# Make changes
# ... code changes ...

# Test changes
npm test
python -m pytest

# Commit changes
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/new-feature-name
```

#### Code Review Process
1. **Create Pull Request**: Submit PR for review
2. **Code Review**: Team reviews code changes
3. **Testing**: Automated and manual testing
4. **Approval**: Code approved by maintainers
5. **Merge**: Feature merged to main branch

### 2. Bug Fixes

#### Bug Fix Workflow
```bash
# Create bug fix branch
git checkout -b bugfix/issue-description

# Fix the bug
# ... code changes ...

# Test fix
npm test
python -m pytest

# Commit fix
git add .
git commit -m "fix: resolve issue description"

# Push fix
git push origin bugfix/issue-description
```

### 3. Testing

#### Unit Testing
```bash
# Run Node.js tests
npm test

# Run Python tests
cd python_backend
python -m pytest

# Run all tests
npm run test:all
```

#### Integration Testing
```bash
# Test Electron app
npm run test:electron

# Test Python backend
cd python_backend
python -m pytest tests/integration/

# Test API endpoints
npm run test:api
```

## 💻 Code Standards and Best Practices

### JavaScript/Node.js Standards

#### Code Style
```javascript
// Use ES6+ features
const { app, BrowserWindow } = require('electron');

// Use async/await for asynchronous operations
async function initializeApp() {
    try {
        await createMainWindow();
        await startPythonBackend();
        console.log('App initialized successfully');
    } catch (error) {
        console.error('Initialization failed:', error);
    }
}

// Use meaningful variable names
const detectionService = new ObjectDetectionService();
const sessionManager = new SessionManager();

// Use JSDoc for function documentation
/**
 * Creates a new session for object detection
 * @param {Object} options - Session options
 * @param {string} options.userId - User identifier
 * @param {number} options.timeout - Session timeout in seconds
 * @returns {Promise<string>} Session ID
 */
async function createSession(options) {
    // Implementation
}
```

#### Error Handling
```javascript
// Use try-catch for error handling
try {
    const result = await processImage(imageData);
    return result;
} catch (error) {
    console.error('Image processing failed:', error);
    throw new Error(`Processing failed: ${error.message}`);
}

// Use proper error types
class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}
```

### Python Standards

#### Code Style
```python
# Follow PEP 8 style guide
import os
import sys
from typing import List, Dict, Optional

class ObjectDetectionService:
    """Service for object detection using YOLO models."""
    
    def __init__(self, model_name: str = "yolo11x.pt"):
        """Initialize the detection service.
        
        Args:
            model_name: Name of the YOLO model to use
        """
        self.model_name = model_name
        self.model = None
        self.load_model()
    
    def detect_objects(self, image: Image.Image, 
                      conf_threshold: float = 0.50) -> List[Dict]:
        """Detect objects in an image.
        
        Args:
            image: PIL Image object
            conf_threshold: Confidence threshold for detection
            
        Returns:
            List of detection dictionaries
            
        Raises:
            ValueError: If image is invalid
            RuntimeError: If model is not loaded
        """
        if self.model is None:
            raise RuntimeError("Model not loaded")
        
        # Implementation
        pass
```

#### Type Hints
```python
# Use type hints for better code clarity
from typing import List, Dict, Optional, Union

def process_detections(detections: List[Dict], 
                      threshold: float = 0.5) -> Dict[str, int]:
    """Process detection results and return class counts."""
    pass

def get_model_info(model_path: str) -> Optional[Dict[str, Union[str, int]]]:
    """Get information about a YOLO model."""
    pass
```

### HTML/CSS Standards

#### HTML Structure
```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Object Detection - Mode Selection</title>
    <link rel="stylesheet" href="/static/css/style.css">
</head>
<body>
    <!-- Use semantic HTML elements -->
    <header class="app-header">
        <h1>Object Detection PoC</h1>
    </header>
    
    <main class="app-main">
        <section class="mode-selection">
            <!-- Content -->
        </section>
    </main>
    
    <footer class="app-footer">
        <!-- Footer content -->
    </footer>
</body>
</html>
```

#### CSS Organization
```css
/* Use CSS custom properties for consistency */
:root {
    --primary-color: #667eea;
    --secondary-color: #764ba2;
    --text-color: #333;
    --background-color: #f5f5f5;
}

/* Use BEM methodology for class naming */
.app-header {
    background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
    color: white;
    padding: 1rem;
}

.app-header__title {
    font-size: 1.5rem;
    font-weight: bold;
}

.app-header__subtitle {
    font-size: 0.9rem;
    opacity: 0.8;
}
```

## 🧪 Testing Guidelines

### Unit Testing

#### JavaScript Testing
```javascript
// Use Jest for testing
describe('ObjectDetectionService', () => {
    let service;
    
    beforeEach(() => {
        service = new ObjectDetectionService();
    });
    
    test('should initialize with default model', () => {
        expect(service.modelName).toBe('yolo11x.pt');
    });
    
    test('should handle invalid image data', async () => {
        await expect(service.detectObjects(null))
            .rejects.toThrow('Invalid image data');
    });
});
```

#### Python Testing
```python
# Use pytest for testing
import pytest
from unittest.mock import Mock, patch
from app import ObjectDetectionService

class TestObjectDetectionService:
    def setup_method(self):
        self.service = ObjectDetectionService()
    
    def test_initialization(self):
        assert self.service.model_name == "yolo11x.pt"
    
    @patch('ultralytics.YOLO')
    def test_model_loading(self, mock_yolo):
        self.service.load_model()
        mock_yolo.assert_called_once_with("yolo11x.pt")
    
    def test_invalid_image_handling(self):
        with pytest.raises(ValueError):
            self.service.detect_objects(None)
```

### Integration Testing

#### API Testing
```python
# Test FastAPI endpoints
import pytest
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_detect_endpoint():
    with open("test_image.jpg", "rb") as f:
        response = client.post("/detect/1", 
                             files={"image": f},
                             data={"session_id": "test-session"})
    assert response.status_code == 200
    assert "detections" in response.json()
```

## 🔍 Debugging and Troubleshooting

### Debugging Tools

#### Electron Debugging
```javascript
// Enable DevTools in development
if (isDev) {
    mainWindow.webContents.openDevTools();
}

// Use console.log for debugging
console.log('Debug info:', { data, timestamp: Date.now() });

// Use debugger statement
function processImage(imageData) {
    debugger; // Breakpoint here
    // Processing logic
}
```

#### Python Debugging
```python
# Use pdb for debugging
import pdb

def detect_objects(image):
    pdb.set_trace()  # Breakpoint here
    # Detection logic
    pass

# Use logging for debugging
import logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

logger.debug(f"Processing image: {image.size}")
logger.info("Detection completed successfully")
```

### Common Debugging Scenarios

#### 1. Python Backend Not Starting
```bash
# Check Python process
ps aux | grep python

# Check port availability
netstat -tlnp | grep :8080

# Check logs
tail -f python_backend/logs/app.log
```

#### 2. Electron App Not Loading
```bash
# Check Node.js process
ps aux | grep electron

# Check main process logs
npm run dev 2>&1 | tee logs/electron.log

# Check renderer process
# Open DevTools in the app
```

#### 3. Model Loading Issues
```python
# Check model file
import os
model_path = "python_backend/yolo11x.pt"
print(f"Model exists: {os.path.exists(model_path)}")
print(f"Model size: {os.path.getsize(model_path)} bytes")

# Test model loading
from ultralytics import YOLO
try:
    model = YOLO(model_path)
    print("Model loaded successfully")
except Exception as e:
    print(f"Model loading failed: {e}")
```

## 📦 Build and Deployment

### Development Build
```bash
# Build for development
npm run build:dev

# Build for specific platform
npm run build:win
npm run build:mac
npm run build:linux
```

### Production Build
```bash
# Build for production
npm run build:prod

# Create distribution package
npm run dist
```

### Docker Development
```dockerfile
# Dockerfile for development
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Start development server
CMD ["npm", "run", "dev"]
```

## 🔄 Continuous Integration

### GitHub Actions
```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Setup Python
      uses: actions/setup-python@v2
      with:
        python-version: '3.9'
    
    - name: Install dependencies
      run: |
        npm install
        cd python_backend
        pip install -r requirements.txt
    
    - name: Run tests
      run: |
        npm test
        cd python_backend
        python -m pytest
```

## 📚 Code Documentation

### API Documentation
```python
# Use FastAPI automatic documentation
from fastapi import FastAPI

app = FastAPI(
    title="Object Detection API",
    description="API for object detection using YOLO",
    version="1.0.0"
)

@app.post("/detect/{image_number}")
async def detect_objects(
    image_number: int,
    image: UploadFile = File(...),
    conf_threshold: float = Form(0.50),
    session_id: str = Form(...)
):
    """
    Detect objects in uploaded image.
    
    - **image_number**: Image number (1 or 2)
    - **image**: Image file to process
    - **conf_threshold**: Confidence threshold for detection
    - **session_id**: Session identifier
    
    Returns detection results with bounding boxes and class information.
    """
    pass
```

### Code Comments
```javascript
/**
 * ObjectDetectionElectronApp - Main application class
 * 
 * This class manages the Electron application lifecycle, including:
 * - Window creation and management
 * - Python backend process control
 * - IPC communication between main and renderer processes
 * - Application menu and native features
 * 
 * @class ObjectDetectionElectronApp
 */
class ObjectDetectionElectronApp {
    /**
     * Initialize the application
     * 
     * This method performs the complete application initialization:
     * 1. Find available port for Python backend
     * 2. Create main application window
     * 3. Start Python backend process
     * 4. Wait for backend to be ready
     * 5. Load web interface
     * 
     * @async
     * @returns {Promise<void>}
     * @throws {Error} If initialization fails
     */
    async initialize() {
        // Implementation
    }
}
```

## 🚀 Performance Optimization

### Frontend Optimization
```javascript
// Use requestAnimationFrame for smooth animations
function animateDetectionResults() {
    requestAnimationFrame(() => {
        // Animation logic
    });
}

// Debounce user input
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Use Web Workers for heavy computation
const worker = new Worker('detection-worker.js');
worker.postMessage(imageData);
worker.onmessage = (event) => {
    const results = event.data;
    // Process results
};
```

### Backend Optimization
```python
# Use asyncio for concurrent operations
import asyncio

async def process_multiple_images(images):
    tasks = [process_single_image(img) for img in images]
    results = await asyncio.gather(*tasks)
    return results

# Use connection pooling
from sqlalchemy.pool import QueuePool

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_size=10,
    max_overflow=20
)

# Cache expensive operations
from functools import lru_cache

@lru_cache(maxsize=128)
def load_model(model_name):
    return YOLO(model_name)
```

## 🔒 Security Considerations

### Input Validation
```python
# Validate file uploads
def validate_image_file(file: UploadFile) -> bool:
    allowed_types = ["image/jpeg", "image/png", "image/bmp"]
    if file.content_type not in allowed_types:
        raise HTTPException(400, "Invalid file type")
    
    if file.size > 10 * 1024 * 1024:  # 10MB limit
        raise HTTPException(400, "File too large")
    
    return True
```

### Secure Communication
```javascript
// Use HTTPS in production
const isSecure = process.env.NODE_ENV === 'production';
const protocol = isSecure ? 'https:' : 'http:';

// Validate session IDs
function validateSessionId(sessionId) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(sessionId);
}
```

---

*This development guide provides comprehensive instructions for contributing to the Object Detection PoC Electron project. Follow these guidelines to ensure code quality, maintainability, and consistency across the codebase.*
