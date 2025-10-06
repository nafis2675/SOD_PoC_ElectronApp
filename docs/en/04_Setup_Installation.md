# Setup & Installation Guide - Object Detection PoC Electron

## 🚀 Quick Start Installation

This guide provides step-by-step instructions for setting up the Object Detection PoC Electron application on different operating systems. Follow the instructions for your specific platform.

## 📋 Prerequisites

### System Requirements
- **Operating System**: Windows 10/11, macOS 10.15+, or Linux (Ubuntu 18.04+)
- **RAM**: Minimum 4GB (8GB recommended)
- **Storage**: 3GB free space
- **CPU**: Multi-core processor (Intel i5/AMD Ryzen 5 or better)
- **GPU**: Optional but recommended for better performance

### Required Software
- **Node.js**: Version 16.0.0 or higher
- **Python**: Version 3.8 or higher
- **Git**: For version control (optional)

## 🔧 Installation Methods

### Method 1: Automated Setup (Recommended)

#### Step 1: Download the Application
```bash
# Clone the repository (if using Git)
git clone <repository-url>
cd OD_PoC_Electron

# Or download and extract the ZIP file
# Extract to your desired location
```

#### Step 2: Run the Setup Script
```bash
# Windows
setup.bat

# macOS/Linux
chmod +x setup.sh
./setup.sh
```

The setup script will automatically:
- Install Node.js dependencies
- Create Python virtual environment
- Install Python dependencies
- Download YOLO model
- Configure the application

### Method 2: Manual Setup

#### Step 1: Install Node.js Dependencies
```bash
# Navigate to project directory
cd OD_PoC_Electron

# Install Node.js dependencies
npm install

# Verify installation
npm list
```

#### Step 2: Set Up Python Environment
```bash
# Navigate to Python backend directory
cd python_backend

# Create virtual environment
python -m venv python_env

# Activate virtual environment
# Windows
python_env\Scripts\activate
# macOS/Linux
source python_env/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Verify installation
pip list
```

#### Step 3: Download YOLO Model
```bash
# The YOLO model will be downloaded automatically on first run
# Or download manually:
python -c "from ultralytics import YOLO; YOLO('yolo11x.pt')"
```

## 🖥️ Platform-Specific Instructions

### Windows Installation

#### Prerequisites
1. **Install Node.js**
   - Download from [nodejs.org](https://nodejs.org/)
   - Choose LTS version (18.x or higher)
   - Run installer with default settings

2. **Install Python**
   - Download from [python.org](https://python.org/)
   - Choose Python 3.9 or higher
   - **Important**: Check "Add Python to PATH" during installation

3. **Install Git** (Optional)
   - Download from [git-scm.com](https://git-scm.com/)
   - Use default installation settings

#### Installation Steps
```cmd
# Open Command Prompt or PowerShell
cd C:\path\to\OD_PoC_Electron

# Install dependencies
npm install

# Set up Python environment
cd python_backend
python -m venv python_env
python_env\Scripts\activate
pip install -r requirements.txt

# Return to root directory
cd ..

# Test installation
npm run dev
```

#### Troubleshooting Windows Issues
- **Python not found**: Ensure Python is added to PATH
- **Permission errors**: Run Command Prompt as Administrator
- **Node.js issues**: Restart terminal after Node.js installation

### macOS Installation

#### Prerequisites
1. **Install Homebrew** (Package Manager)
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. **Install Node.js**
   ```bash
   brew install node
   ```

3. **Install Python**
   ```bash
   brew install python@3.9
   ```

#### Installation Steps
```bash
# Navigate to project directory
cd /path/to/OD_PoC_Electron

# Install dependencies
npm install

# Set up Python environment
cd python_backend
python3 -m venv python_env
source python_env/bin/activate
pip install -r requirements.txt

# Return to root directory
cd ..

# Test installation
npm run dev
```

#### Troubleshooting macOS Issues
- **Permission denied**: Use `sudo` for system-wide installations
- **Python version conflicts**: Use `python3` explicitly
- **Homebrew issues**: Update Homebrew with `brew update`

### Linux Installation

#### Prerequisites (Ubuntu/Debian)
```bash
# Update package list
sudo apt update

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Python and pip
sudo apt install python3 python3-pip python3-venv

# Install build tools
sudo apt install build-essential
```

#### Prerequisites (CentOS/RHEL)
```bash
# Install Node.js
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# Install Python
sudo yum install python3 python3-pip

# Install build tools
sudo yum groupinstall "Development Tools"
```

#### Installation Steps
```bash
# Navigate to project directory
cd /path/to/OD_PoC_Electron

# Install dependencies
npm install

# Set up Python environment
cd python_backend
python3 -m venv python_env
source python_env/bin/activate
pip install -r requirements.txt

# Return to root directory
cd ..

# Test installation
npm run dev
```

#### Troubleshooting Linux Issues
- **Permission errors**: Use `sudo` for system packages
- **Missing dependencies**: Install build-essential package
- **Python issues**: Ensure python3-venv is installed

## 🔍 Verification and Testing

### Step 1: Verify Node.js Installation
```bash
# Check Node.js version
node --version
# Should output: v18.x.x or higher

# Check npm version
npm --version
# Should output: 8.x.x or higher
```

### Step 2: Verify Python Installation
```bash
# Check Python version
python --version
# Should output: Python 3.8.x or higher

# Check pip version
pip --version
# Should output: pip 21.x.x or higher
```

### Step 3: Test Application
```bash
# Start development server
npm run dev

# Or start production build
npm start
```

### Step 4: Verify Backend Connection
1. Open the application
2. Check if the Python backend starts successfully
3. Verify that the web interface loads
4. Test basic functionality (upload an image)

## 🚀 Running the Application

### Development Mode
```bash
# Start with development tools
npm run dev

# Features:
# - Hot reloading
# - Developer tools
# - Debug logging
# - Development server
```

### Production Mode
```bash
# Start production build
npm start

# Features:
# - Optimized performance
# - No developer tools
# - Production logging
# - Stable server
```

### Build for Distribution
```bash
# Build for current platform
npm run build

# Build for specific platforms
npm run build-win    # Windows
npm run build-mac    # macOS
npm run build-linux  # Linux

# Clean build directory
npm run clean
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:
```env
# Development settings
NODE_ENV=development
ELECTRON_MODE=1

# Server settings
PORT=8080
HOST=127.0.0.1

# Model settings
MODEL_NAME=yolo11x.pt
CONF_THRESHOLD=0.50
IOU_THRESHOLD=0.15

# Performance settings
MAX_DETECTIONS=500
IMAGE_SIZE=640
```

### Application Settings
Modify `package.json` for custom configuration:
```json
{
  "scripts": {
    "start": "electron .",
    "dev": "electron . --dev",
    "build": "electron-builder"
  },
  "build": {
    "appId": "com.yourcompany.object-detection-poc",
    "productName": "Object Detection PoC"
  }
}
```

## 🛠️ Advanced Setup

### Custom Python Environment
```bash
# Create custom virtual environment
python -m venv custom_env

# Activate custom environment
source custom_env/bin/activate  # Linux/macOS
custom_env\Scripts\activate     # Windows

# Install specific versions
pip install torch==2.1.0
pip install ultralytics==8.0.200
```

### GPU Acceleration Setup
```bash
# Install CUDA-enabled PyTorch (if you have NVIDIA GPU)
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

# Verify GPU availability
python -c "import torch; print(torch.cuda.is_available())"
```

### Custom YOLO Model
```bash
# Download custom model
wget https://github.com/ultralytics/assets/releases/download/v0.0.0/yolo11x.pt

# Or use different model sizes
# yolo11n.pt - Nano (fastest)
# yolo11s.pt - Small
# yolo11m.pt - Medium
# yolo11l.pt - Large
# yolo11x.pt - Extra Large (default)
```

## 🔄 Updates and Maintenance

### Updating Dependencies
```bash
# Update Node.js dependencies
npm update
npm audit fix

# Update Python dependencies
cd python_backend
source python_env/bin/activate
pip install --upgrade -r requirements.txt
```

### Updating the Application
```bash
# Pull latest changes (if using Git)
git pull origin main

# Reinstall dependencies
npm install
cd python_backend
pip install -r requirements.txt
```

### Backup and Restore
```bash
# Backup important files
cp -r python_backend/python_env python_env_backup
cp yolo11x.pt yolo11x.pt.backup

# Restore from backup
cp -r python_env_backup python_backend/python_env
cp yolo11x.pt.backup yolo11x.pt
```

## 🚨 Common Installation Issues

### Issue 1: Python Not Found
**Error**: `python: command not found`
**Solution**:
```bash
# Windows: Add Python to PATH
# macOS/Linux: Use python3
python3 --version
python3 -m pip install -r requirements.txt
```

### Issue 2: Node.js Version Issues
**Error**: `Node.js version incompatible`
**Solution**:
```bash
# Install correct Node.js version
# Use Node Version Manager (nvm)
nvm install 18
nvm use 18
```

### Issue 3: Permission Errors
**Error**: `Permission denied`
**Solution**:
```bash
# Linux/macOS: Use sudo for system packages
sudo apt install python3-pip

# Or install locally
pip install --user -r requirements.txt
```

### Issue 4: Model Download Issues
**Error**: `Model download failed`
**Solution**:
```bash
# Manual model download
wget https://github.com/ultralytics/assets/releases/download/v0.0.0/yolo11x.pt
mv yolo11x.pt python_backend/
```

### Issue 5: Port Already in Use
**Error**: `Port 8080 already in use`
**Solution**:
```bash
# Find and kill process using port
lsof -ti:8080 | xargs kill -9

# Or change port in configuration
export PORT=8081
npm start
```

## 📞 Getting Help

### Support Resources
1. **Documentation**: Check other guides in this folder
2. **Troubleshooting**: See Troubleshooting Guide
3. **Community**: Check project repository issues
4. **Logs**: Check application logs for error details

### Log Files
- **Electron Logs**: Check console output
- **Python Logs**: Check terminal output
- **System Logs**: Check system event logs

### Debug Mode
```bash
# Enable debug logging
DEBUG=* npm run dev

# Or with specific modules
DEBUG=electron,fastapi npm run dev
```

---

*This setup guide provides comprehensive instructions for installing and configuring the Object Detection PoC Electron application. For troubleshooting specific issues, refer to the Troubleshooting Guide.*
