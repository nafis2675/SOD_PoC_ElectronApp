# Libraries & Dependencies Guide - Object Detection PoC Electron

## 📦 Complete Dependency Overview

This guide provides a comprehensive list of all libraries, frameworks, and dependencies used in the Object Detection PoC Electron application. Each dependency is categorized by its purpose and includes version information, usage details, and alternatives.

## 🏗️ Architecture Dependencies

### Core Framework Dependencies

#### Electron Framework
```json
{
  "electron": "^27.0.0",
  "electron-builder": "^24.6.4"
}
```

**Purpose**: Desktop application framework
- **Electron**: Main framework for creating cross-platform desktop apps
- **Electron Builder**: Application packaging and distribution tool
- **Version**: Latest stable (27.0.0)
- **Alternatives**: Tauri, Neutralino.js, NW.js

#### Node.js Runtime
```json
{
  "node": ">=16.0.0"
}
```

**Purpose**: JavaScript runtime environment
- **Required Version**: Node.js 16.0.0 or higher
- **Features Used**: ES6+ modules, async/await, modern JavaScript features
- **Package Manager**: npm (included with Node.js)

## 🐍 Python Backend Dependencies

### Core Python Framework

#### FastAPI Framework
```python
fastapi>=0.104.1
uvicorn[standard]>=0.24.0
python-multipart>=0.0.6
jinja2>=3.1.2
```

**Purpose**: Modern web framework for building APIs
- **FastAPI**: High-performance web framework with automatic API documentation
- **Uvicorn**: ASGI server for running FastAPI applications
- **Python-Multipart**: Handle file uploads and form data
- **Jinja2**: Template engine for HTML rendering

**Key Features**:
- Automatic API documentation (Swagger/OpenAPI)
- Type hints and validation
- Async/await support
- High performance (comparable to Node.js and Go)

### AI/ML Core Dependencies

#### YOLO and Computer Vision
```python
ultralytics>=8.0.200
opencv-python>=4.8.1.78
pillow>=10.0.1
numpy>=1.24.3
torch>=2.1.0
torchvision>=0.16.0
```

**Purpose**: Object detection and computer vision processing
- **Ultralytics**: YOLO model management and inference
- **OpenCV**: Computer vision library for image/video processing
- **Pillow (PIL)**: Python Imaging Library for image manipulation
- **NumPy**: Numerical computing and array operations
- **PyTorch**: Deep learning framework (YOLO backend)
- **Torchvision**: Computer vision utilities for PyTorch

**Model Information**:
- **Default Model**: YOLO11x (yolo11x.pt)
- **Classes**: 80+ object classes (COCO dataset)
- **Input Size**: 640x640 pixels (configurable)
- **Framework**: PyTorch-based

### Real-time Communication

#### WebSocket Support
```python
websockets>=12.0
```

**Purpose**: Real-time bidirectional communication
- **WebSockets**: Enables real-time video processing
- **Features**: Low-latency communication, binary data support
- **Use Cases**: Live video streaming, real-time detection results

### Utility Libraries

#### Core Utilities
```python
python-dotenv>=1.0.0
requests>=2.31.0
aiofiles>=23.2.1
python-json-logger>=2.0.7
```

**Purpose**: Essential utility functions
- **Python-dotenv**: Environment variable management
- **Requests**: HTTP library for API calls
- **Aiofiles**: Asynchronous file operations
- **Python-json-logger**: Structured logging

## 🌐 Frontend Dependencies

### Core Frontend Libraries

#### Electron Utilities
```json
{
  "electron-is-dev": "^2.0.0",
  "fs-extra": "^11.1.1",
  "node-fetch": "^3.3.2",
  "find-free-port": "^2.0.0"
}
```

**Purpose**: Electron application utilities
- **Electron-is-dev**: Detect development vs production environment
- **Fs-extra**: Enhanced file system operations
- **Node-fetch**: HTTP client for Node.js (fetch API polyfill)
- **Find-free-port**: Automatic port discovery for server startup

### Development Dependencies

#### Build and Development Tools
```json
{
  "rimraf": "^5.0.5"
}
```

**Purpose**: Development and build utilities
- **Rimraf**: Cross-platform file deletion utility
- **Usage**: Clean build directories, remove temporary files

## 📊 Dependency Categories

### Production Dependencies

#### Critical Dependencies (Must Have)
1. **Electron**: Desktop application framework
2. **FastAPI**: Web API framework
3. **Ultralytics**: YOLO model management
4. **PyTorch**: Deep learning framework
5. **OpenCV**: Computer vision processing

#### Important Dependencies (Highly Recommended)
1. **Uvicorn**: ASGI server
2. **Pillow**: Image processing
3. **NumPy**: Numerical computing
4. **WebSockets**: Real-time communication
5. **Python-multipart**: File upload handling

#### Optional Dependencies (Nice to Have)
1. **Python-dotenv**: Environment management
2. **Aiofiles**: Async file operations
3. **Python-json-logger**: Structured logging
4. **Requests**: HTTP client
5. **Jinja2**: Template engine

### Development Dependencies

#### Build Tools
- **Electron Builder**: Application packaging
- **Rimraf**: Build cleanup utility

#### Development Utilities
- **Electron-is-dev**: Environment detection
- **Fs-extra**: Enhanced file operations
- **Node-fetch**: HTTP client
- **Find-free-port**: Port management

## 🔧 Installation Commands

### Node.js Dependencies
```bash
# Install all Node.js dependencies
npm install

# Install specific dependencies
npm install electron@^27.0.0
npm install electron-builder@^24.6.4
npm install electron-is-dev@^2.0.0
npm install fs-extra@^11.1.1
npm install node-fetch@^3.3.2
npm install find-free-port@^2.0.0
npm install rimraf@^5.0.5 --save-dev
```

### Python Dependencies
```bash
# Create virtual environment
python -m venv python_backend/python_env

# Activate virtual environment
# Windows
python_backend/python_env/Scripts/activate
# macOS/Linux
source python_backend/python_env/bin/activate

# Install dependencies
pip install -r python_backend/requirements.txt

# Install specific dependencies
pip install fastapi>=0.104.1
pip install uvicorn[standard]>=0.24.0
pip install ultralytics>=8.0.200
pip install opencv-python>=4.8.1.78
pip install pillow>=10.0.1
pip install numpy>=1.24.3
pip install torch>=2.1.0
pip install torchvision>=0.16.0
pip install websockets>=12.0
pip install python-dotenv>=1.0.0
pip install requests>=2.31.0
pip install aiofiles>=23.2.1
pip install python-json-logger>=2.0.7
```

## 📋 Version Compatibility

### Node.js Version Requirements
- **Minimum**: Node.js 16.0.0
- **Recommended**: Node.js 18.0.0 or higher
- **Latest Tested**: Node.js 20.x.x
- **Package Manager**: npm 8.0.0 or higher

### Python Version Requirements
- **Minimum**: Python 3.8
- **Recommended**: Python 3.9 or higher
- **Latest Tested**: Python 3.11.x
- **Package Manager**: pip 21.0.0 or higher

### Operating System Support
- **Windows**: Windows 10/11 (x64)
- **macOS**: macOS 10.15+ (Intel and Apple Silicon)
- **Linux**: Ubuntu 18.04+, CentOS 7+, Debian 10+

## 🔍 Dependency Analysis

### Size Analysis
```
Total Node.js Dependencies: ~150MB
├── Electron: ~120MB
├── Electron Builder: ~15MB
└── Other Dependencies: ~15MB

Total Python Dependencies: ~2.5GB
├── PyTorch: ~1.8GB
├── OpenCV: ~200MB
├── Ultralytics: ~150MB
├── Other ML Libraries: ~200MB
└── Other Dependencies: ~150MB

YOLO Model File: ~200MB
├── yolo11x.pt: ~200MB
```

### Performance Impact
- **Startup Time**: 2-5 seconds (model loading)
- **Memory Usage**: 1-2GB RAM
- **CPU Usage**: Moderate during detection
- **GPU Usage**: Optional but recommended

## 🛠️ Alternative Libraries

### Electron Alternatives
- **Tauri**: Rust-based desktop framework
- **Neutralino.js**: Lightweight alternative
- **NW.js**: Node.js-based framework
- **Progressive Web App**: Browser-based solution

### FastAPI Alternatives
- **Django**: Full-stack web framework
- **Flask**: Lightweight web framework
- **Sanic**: Async Python web framework
- **Quart**: Async Flask alternative

### YOLO Alternatives
- **TensorFlow Object Detection**: Google's framework
- **Detectron2**: Facebook's framework
- **MMDetection**: OpenMMLab's framework
- **YOLOv5**: Alternative YOLO implementation

## 🔧 Customization Options

### Model Customization
```python
# Use different YOLO models
model_names = [
    "yolo11n.pt",  # Nano (fastest, least accurate)
    "yolo11s.pt",  # Small
    "yolo11m.pt",  # Medium
    "yolo11l.pt",  # Large
    "yolo11x.pt"   # Extra Large (default, most accurate)
]
```

### Framework Customization
```python
# Alternative AI frameworks
frameworks = {
    "pytorch": "torch>=2.1.0",
    "tensorflow": "tensorflow>=2.13.0",
    "onnx": "onnxruntime>=1.15.0"
}
```

## 📚 Documentation References

### Official Documentation
- [Electron Documentation](https://www.electronjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Ultralytics YOLO Documentation](https://docs.ultralytics.com/)
- [PyTorch Documentation](https://pytorch.org/docs/)
- [OpenCV Documentation](https://docs.opencv.org/)

### Community Resources
- [Electron Community](https://github.com/electron/electron)
- [FastAPI Community](https://github.com/tiangolo/fastapi)
- [YOLO Community](https://github.com/ultralytics/ultralytics)
- [PyTorch Community](https://github.com/pytorch/pytorch)

## 🔄 Dependency Updates

### Update Strategy
1. **Regular Updates**: Monthly dependency updates
2. **Security Updates**: Immediate security patch application
3. **Major Updates**: Careful testing before major version updates
4. **Compatibility Testing**: Ensure all dependencies work together

### Update Commands
```bash
# Update Node.js dependencies
npm update
npm audit fix

# Update Python dependencies
pip install --upgrade -r requirements.txt
pip check
```

## 🚨 Common Issues and Solutions

### Dependency Conflicts
- **Issue**: Version conflicts between packages
- **Solution**: Use virtual environments and lock files

### Installation Failures
- **Issue**: Package installation errors
- **Solution**: Check system requirements and dependencies

### Memory Issues
- **Issue**: High memory usage
- **Solution**: Optimize model loading and processing

### Performance Issues
- **Issue**: Slow detection performance
- **Solution**: Use GPU acceleration and model optimization

---

*This comprehensive guide covers all dependencies used in the Object Detection PoC Electron application. For specific installation instructions, refer to the Setup & Installation Guide.*
