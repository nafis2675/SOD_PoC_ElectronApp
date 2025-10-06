# Troubleshooting Guide - Object Detection PoC Electron

## 🚨 Common Issues and Solutions

This comprehensive troubleshooting guide covers the most common issues encountered when using the Object Detection PoC Electron application, along with step-by-step solutions and diagnostic procedures.

## 📋 Quick Diagnostic Checklist

### Before Starting Troubleshooting
- [ ] Check system requirements (RAM, storage, CPU)
- [ ] Verify all dependencies are installed
- [ ] Check application logs for error messages
- [ ] Ensure stable internet connection
- [ ] Verify file permissions

### System Health Check
```bash
# Check system resources
free -h                    # Memory usage
df -h                      # Disk space
top                        # CPU usage
ps aux | grep -E "(node|python)"  # Running processes
```

## 🔧 Application Startup Issues

### Issue 1: Application Won't Start

#### Symptoms
- Electron app fails to launch
- Blank window appears
- Application crashes immediately
- Error messages in console

#### Diagnostic Steps
```bash
# 1. Check Node.js installation
node --version
npm --version

# 2. Check if dependencies are installed
npm list

# 3. Try starting in development mode
npm run dev

# 4. Check for port conflicts
netstat -tlnp | grep :8080
```

#### Solutions
```bash
# Solution 1: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Solution 2: Clear npm cache
npm cache clean --force

# Solution 3: Check for conflicting processes
sudo lsof -i :8080
sudo kill -9 <PID>

# Solution 4: Update Node.js
# Download latest LTS version from nodejs.org
```

### Issue 2: Python Backend Won't Start

#### Symptoms
- "Python process failed to start" error
- Backend server not responding
- Model loading errors
- Port binding failures

#### Diagnostic Steps
```bash
# 1. Check Python installation
python --version
python3 --version

# 2. Check virtual environment
cd python_backend
source python_env/bin/activate
pip list

# 3. Test Python backend manually
python app.py

# 4. Check Python logs
tail -f python_backend/logs/app.log
```

#### Solutions
```bash
# Solution 1: Recreate virtual environment
cd python_backend
rm -rf python_env
python3 -m venv python_env
source python_env/bin/activate
pip install -r requirements.txt

# Solution 2: Fix Python path issues
export PYTHONPATH="${PYTHONPATH}:$(pwd)/python_backend"

# Solution 3: Install missing system dependencies
sudo apt install python3-dev python3-pip build-essential

# Solution 4: Check file permissions
chmod +x python_backend/app.py
```

### Issue 3: Model Loading Failures

#### Symptoms
- "Model not loaded" errors
- YOLO model download failures
- CUDA/GPU related errors
- Memory allocation errors

#### Diagnostic Steps
```python
# Test model loading in Python
from ultralytics import YOLO
import torch

# Check if model file exists
import os
model_path = "python_backend/yolo11x.pt"
print(f"Model exists: {os.path.exists(model_path)}")
print(f"Model size: {os.path.getsize(model_path)} bytes")

# Test GPU availability
print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA device count: {torch.cuda.device_count()}")

# Test model loading
try:
    model = YOLO(model_path)
    print("Model loaded successfully")
except Exception as e:
    print(f"Model loading failed: {e}")
```

#### Solutions
```bash
# Solution 1: Download model manually
cd python_backend
wget https://github.com/ultralytics/assets/releases/download/v0.0.0/yolo11x.pt

# Solution 2: Use CPU-only PyTorch
pip uninstall torch torchvision
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu

# Solution 3: Increase system memory
# Add swap space if needed
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Solution 4: Use smaller model
# Replace yolo11x.pt with yolo11n.pt for lower memory usage
```

## 🖼️ Image Processing Issues

### Issue 4: Image Upload Failures

#### Symptoms
- File upload errors
- "Invalid file format" messages
- Large file upload timeouts
- Memory errors during processing

#### Diagnostic Steps
```javascript
// Check file validation in browser console
console.log('File size:', file.size);
console.log('File type:', file.type);
console.log('File name:', file.name);

// Test with different image formats
const allowedTypes = ['image/jpeg', 'image/png', 'image/bmp', 'image/gif'];
console.log('File type allowed:', allowedTypes.includes(file.type));
```

#### Solutions
```bash
# Solution 1: Check file size limits
# Modify nginx configuration for larger uploads
client_max_body_size 10M;

# Solution 2: Convert image format
# Use ImageMagick to convert problematic formats
convert input.tiff output.jpg

# Solution 3: Compress large images
# Use PIL to resize images
python -c "
from PIL import Image
img = Image.open('large_image.jpg')
img.thumbnail((1920, 1080))
img.save('compressed_image.jpg')
"

# Solution 4: Clear temporary files
rm -rf /tmp/object-detection-*
```

### Issue 5: Detection Accuracy Issues

#### Symptoms
- Low detection accuracy
- Missing objects in results
- False positive detections
- Inconsistent results

#### Diagnostic Steps
```python
# Test detection parameters
detection_params = {
    "conf_threshold": [0.1, 0.3, 0.5, 0.7],
    "iou_threshold": [0.1, 0.3, 0.5],
    "max_detection": [50, 100, 500]
}

# Test with different parameters
for conf in detection_params["conf_threshold"]:
    results = model.predict(image, conf=conf)
    print(f"Conf {conf}: {len(results[0].boxes)} detections")
```

#### Solutions
```python
# Solution 1: Adjust detection parameters
# Lower confidence threshold for more detections
detection_service.detect_objects(
    image, 
    conf_threshold=0.25,  # Lower from 0.5
    iou_threshold=0.1,    # Lower from 0.15
    max_detection=1000    # Higher from 500
)

# Solution 2: Use different model size
# Try yolo11n.pt for faster processing
# Try yolo11x.pt for better accuracy

# Solution 3: Preprocess images
# Resize images to optimal size
image = image.resize((640, 640))

# Solution 4: Use custom model
# Train or download custom YOLO model for specific objects
```

## 🎥 Video Processing Issues

### Issue 6: Camera Access Problems

#### Symptoms
- "Camera not found" errors
- Permission denied messages
- Poor video quality
- Frame rate issues

#### Diagnostic Steps
```javascript
// Check camera permissions in browser
navigator.mediaDevices.getUserMedia({ video: true })
  .then(stream => {
    console.log('Camera access granted');
    console.log('Video tracks:', stream.getVideoTracks());
  })
  .catch(error => {
    console.error('Camera access denied:', error);
  });
```

#### Solutions
```bash
# Solution 1: Grant camera permissions
# In browser: Allow camera access when prompted
# In system: Check privacy settings

# Solution 2: Use different camera
# Try external USB camera
# Check camera drivers

# Solution 3: Adjust video settings
const constraints = {
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
    frameRate: { ideal: 10 }
  }
};

# Solution 4: Check camera conflicts
# Close other applications using camera
# Restart browser/application
```

### Issue 7: Real-time Processing Performance

#### Symptoms
- Low frame rates
- High CPU usage
- Delayed detection results
- Application freezing

#### Diagnostic Steps
```bash
# Monitor system performance
htop                    # CPU and memory usage
nvidia-smi             # GPU usage (if available)
iostat 1               # Disk I/O

# Check processing times
# Add timing logs to detect bottlenecks
```

#### Solutions
```python
# Solution 1: Optimize frame processing
# Reduce frame size for faster processing
frame_size = (416, 416)  # Smaller than 640x640

# Solution 2: Reduce detection frequency
# Process every 3rd frame instead of every frame
frame_skip = 3

# Solution 3: Use GPU acceleration
# Install CUDA-enabled PyTorch
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu118

# Solution 4: Optimize model parameters
# Use smaller model for real-time processing
model_name = "yolo11n.pt"  # Nano model
```

## 🌐 Network and Connectivity Issues

### Issue 8: Network Access Problems

#### Symptoms
- Cannot access from other devices
- Connection timeouts
- Port binding failures
- Firewall blocking connections

#### Diagnostic Steps
```bash
# Check network configuration
ip addr show                    # Network interfaces
netstat -tlnp | grep :8080     # Port binding
ss -tlnp | grep :8080          # Alternative port check

# Test connectivity
curl -I http://localhost:8080/health
curl -I http://192.168.1.100:8080/health
```

#### Solutions
```bash
# Solution 1: Check firewall settings
sudo ufw status
sudo ufw allow 8080

# Solution 2: Configure network binding
# Ensure server binds to 0.0.0.0 not 127.0.0.1
export HOST=0.0.0.0

# Solution 3: Check router settings
# Port forwarding may be needed
# UPnP settings

# Solution 4: Use different port
export PORT=3000
npm start
```

### Issue 9: WebSocket Connection Issues

#### Symptoms
- Real-time features not working
- Connection drops frequently
- WebSocket errors in console
- Video streaming failures

#### Diagnostic Steps
```javascript
// Test WebSocket connection
const ws = new WebSocket('ws://localhost:8080/ws/video/test-client');
ws.onopen = () => console.log('WebSocket connected');
ws.onerror = (error) => console.error('WebSocket error:', error);
ws.onclose = () => console.log('WebSocket closed');
```

#### Solutions
```bash
# Solution 1: Check WebSocket support
# Ensure nginx supports WebSocket proxying
location / {
    proxy_pass http://backend;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}

# Solution 2: Increase timeout values
proxy_connect_timeout 60s;
proxy_send_timeout 60s;
proxy_read_timeout 60s;

# Solution 3: Check for proxy interference
# Disable corporate proxy
# Check antivirus software

# Solution 4: Use HTTPS for WebSocket
# WebSocket over HTTPS (WSS) may be required
```

## 💾 Memory and Performance Issues

### Issue 10: Memory Leaks and High Usage

#### Symptoms
- Gradually increasing memory usage
- Application slowdown over time
- Out of memory errors
- System becoming unresponsive

#### Diagnostic Steps
```bash
# Monitor memory usage
free -h
ps aux --sort=-%mem | head -10
cat /proc/meminfo

# Check for memory leaks
# Use browser DevTools Memory tab
# Monitor Python process memory
```

#### Solutions
```python
# Solution 1: Implement session cleanup
# Automatic cleanup of old sessions
session_manager.cleanup_old_sessions(max_age_hours=1)

# Solution 2: Optimize image processing
# Clear image data after processing
del image_data
gc.collect()

# Solution 3: Limit concurrent processing
# Process one image at a time
max_concurrent_requests = 1

# Solution 4: Restart application periodically
# Implement graceful restart mechanism
```

### Issue 11: Slow Performance

#### Symptoms
- Slow image processing
- High CPU usage
- Long response times
- Application freezing

#### Diagnostic Steps
```bash
# Profile application performance
python -m cProfile app.py
node --prof main.js

# Check system bottlenecks
iostat 1
iotop
```

#### Solutions
```python
# Solution 1: Use GPU acceleration
# Install CUDA-enabled PyTorch
torch.cuda.set_device(0)

# Solution 2: Optimize model loading
# Cache loaded model
@lru_cache(maxsize=1)
def get_model():
    return YOLO('yolo11x.pt')

# Solution 3: Use smaller model
# Switch to yolo11n.pt for faster processing
model_name = "yolo11n.pt"

# Solution 4: Implement caching
# Cache detection results
redis_client.setex(f"detection:{image_hash}", 3600, result)
```

## 🔒 Security and Permission Issues

### Issue 12: File Permission Errors

#### Symptoms
- "Permission denied" errors
- Cannot write to directories
- File access errors
- Security warnings

#### Diagnostic Steps
```bash
# Check file permissions
ls -la python_backend/
ls -la logs/
ls -la data/

# Check user permissions
whoami
groups
id
```

#### Solutions
```bash
# Solution 1: Fix file permissions
chmod 755 python_backend/
chmod 644 python_backend/*.py
chmod 755 logs/
chmod 755 data/

# Solution 2: Fix ownership
sudo chown -R $USER:$USER python_backend/
sudo chown -R $USER:$USER logs/
sudo chown -R $USER:$USER data/

# Solution 3: Run with proper user
# Don't run as root
sudo -u appuser npm start

# Solution 4: Check SELinux/AppArmor
sudo setsebool -P httpd_can_network_connect 1
```

### Issue 13: Security Warnings

#### Symptoms
- SSL/TLS warnings
- Certificate errors
- Security headers missing
- CORS errors

#### Diagnostic Steps
```bash
# Check SSL configuration
openssl s_client -connect your-domain.com:443

# Test security headers
curl -I https://your-domain.com
```

#### Solutions
```bash
# Solution 1: Install SSL certificate
# Use Let's Encrypt for free SSL
sudo certbot --nginx -d your-domain.com

# Solution 2: Configure security headers
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";

# Solution 3: Fix CORS configuration
# Allow specific origins
CORS_ORIGINS=https://your-domain.com,https://app.your-domain.com

# Solution 4: Update dependencies
npm audit fix
pip install --upgrade -r requirements.txt
```

## 📊 Log Analysis and Debugging

### Log File Locations
```bash
# Application logs
tail -f logs/app.log
tail -f logs/electron.log
tail -f logs/python.log

# System logs
sudo journalctl -u object-detection -f
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/syslog
```

### Common Error Patterns
```bash
# Search for specific errors
grep -i "error" logs/app.log
grep -i "exception" logs/python.log
grep -i "failed" logs/electron.log

# Monitor real-time errors
tail -f logs/app.log | grep -i error
```

### Debug Mode Activation
```bash
# Enable debug logging
export DEBUG=*
export LOG_LEVEL=debug
npm run dev

# Python debug mode
export PYTHONPATH="${PYTHONPATH}:$(pwd)/python_backend"
python -m pdb python_backend/app.py
```

## 🆘 Emergency Recovery

### Complete Application Reset
```bash
#!/bin/bash
# emergency-reset.sh

echo "Emergency reset in progress..."

# Stop all services
sudo systemctl stop object-detection
sudo systemctl stop nginx

# Backup current state
sudo cp -r /opt/object-detection-poc /opt/backup-$(date +%Y%m%d-%H%M%S)

# Clean installation
cd /opt
sudo rm -rf object-detection-poc
git clone <repository-url> object-detection-poc
cd object-detection-poc

# Reinstall everything
npm install
cd python_backend
python3 -m venv python_env
source python_env/bin/activate
pip install -r requirements.txt

# Restart services
sudo systemctl start object-detection
sudo systemctl start nginx

echo "Emergency reset completed!"
```

### Data Recovery
```bash
# Restore from backup
sudo cp -r /opt/backup-20241201-120000 /opt/object-detection-poc

# Restore specific files
sudo cp /opt/backup-20241201-120000/python_backend/yolo11x.pt /opt/object-detection-poc/python_backend/

# Restore configuration
sudo cp /opt/backup-20241201-120000/.env /opt/object-detection-poc/
```

## 📞 Getting Help

### Information to Collect
When reporting issues, please include:

1. **System Information**
   - Operating system and version
   - Node.js version
   - Python version
   - Available RAM and storage

2. **Error Details**
   - Complete error messages
   - Log files (last 100 lines)
   - Steps to reproduce the issue

3. **Configuration**
   - Environment variables
   - Custom settings
   - Network configuration

### Support Channels
- **Documentation**: Check other guides in this folder
- **GitHub Issues**: Report bugs and feature requests
- **Community Forum**: Ask questions and share solutions
- **Email Support**: For critical production issues

### Self-Help Resources
- **Log Analysis**: Use the log analysis section above
- **Performance Monitoring**: Monitor system resources
- **Configuration Validation**: Verify all settings
- **Dependency Updates**: Keep all components updated

---

*This troubleshooting guide covers the most common issues and their solutions. For issues not covered here, please check the logs, gather diagnostic information, and consider the emergency recovery procedures.*
