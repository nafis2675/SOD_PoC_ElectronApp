# Deployment Guide - Object Detection PoC Electron

## 🚀 Production Deployment Overview

This guide provides comprehensive instructions for deploying the Object Detection PoC Electron application to production environments. It covers various deployment scenarios, from single-machine setups to distributed architectures.

## 📋 Deployment Prerequisites

### System Requirements
- **Operating System**: Windows 10/11, macOS 10.15+, or Linux (Ubuntu 18.04+)
- **RAM**: Minimum 8GB (16GB recommended for production)
- **Storage**: 5GB free space
- **CPU**: Multi-core processor (Intel i7/AMD Ryzen 7 or better)
- **GPU**: Recommended for better performance
- **Network**: Stable internet connection for model downloads

### Software Requirements
- **Node.js**: Version 18.0.0 or higher
- **Python**: Version 3.9 or higher
- **Git**: For deployment automation
- **Docker**: Optional, for containerized deployment

## 🏗️ Deployment Architectures

### 1. Single Machine Deployment

#### Architecture Overview
```
┌─────────────────────────────────────────────────────────────┐
│                    Production Machine                       │
├─────────────────────────────────────────────────────────────┤
│  Electron App          │  Python Backend                   │
│  - Desktop Interface   │  - FastAPI Server                 │
│  - User Management     │  - YOLO Model                     │
│  - Local Storage       │  - Session Management             │
│  - Network Sharing     │  - File Processing                │
└─────────────────────────────────────────────────────────────┘
```

#### Deployment Steps
```bash
# 1. Prepare the production environment
sudo apt update && sudo apt upgrade -y

# 2. Install system dependencies
sudo apt install -y python3 python3-pip python3-venv nodejs npm git

# 3. Clone the application
git clone <repository-url>
cd OD_PoC_Electron

# 4. Build the application
npm install
npm run build:prod

# 5. Set up Python backend
cd python_backend
python3 -m venv python_env
source python_env/bin/activate
pip install -r requirements.txt

# 6. Create systemd service
sudo nano /etc/systemd/system/object-detection.service
```

#### Systemd Service Configuration
```ini
[Unit]
Description=Object Detection PoC Electron App
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/opt/object-detection-poc
ExecStart=/usr/bin/node main.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=8080

[Install]
WantedBy=multi-user.target
```

### 2. Containerized Deployment

#### Docker Configuration

##### Dockerfile
```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS frontend-build

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build:prod

# Python backend stage
FROM python:3.9-slim AS backend

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    libgomp1 \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY python_backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application files
COPY python_backend/ .
COPY --from=frontend-build /app/dist ./dist

# Create non-root user
RUN useradd -m -u 1000 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8080

CMD ["python", "app.py"]
```

##### Docker Compose
```yaml
version: '3.8'

services:
  object-detection-app:
    build: .
    ports:
      - "8080:8080"
    environment:
      - NODE_ENV=production
      - PORT=8080
    volumes:
      - ./data:/app/data
      - ./logs:/app/logs
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8080/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - object-detection-app
    restart: unless-stopped
```

### 3. Distributed Deployment

#### Architecture Overview
```
┌─────────────────────────────────────────────────────────────┐
│                    Load Balancer (Nginx)                   │
└─────────────────────┬───────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
┌───────▼───────┐ ┌──▼──────┐ ┌────▼──────┐
│  App Server 1 │ │ App Server 2│ │ App Server 3│
│  - Electron   │ │ - Electron  │ │ - Electron  │
│  - Python     │ │ - Python    │ │ - Python    │
│  - YOLO Model │ │ - YOLO Model│ │ - YOLO Model│
└───────────────┘ └───────────┘ └────────────┘
```

#### Load Balancer Configuration (Nginx)
```nginx
upstream object_detection_backend {
    server app1:8080 weight=3;
    server app2:8080 weight=3;
    server app3:8080 weight=2;
    keepalive 32;
}

server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://object_detection_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Health check endpoint
    location /health {
        proxy_pass http://object_detection_backend/health;
        access_log off;
    }
}
```

## 🔧 Production Configuration

### Environment Variables
```bash
# Production environment file
NODE_ENV=production
PORT=8080
HOST=0.0.0.0

# Model configuration
MODEL_NAME=yolo11x.pt
MODEL_PATH=/app/models
CONF_THRESHOLD=0.50
IOU_THRESHOLD=0.15
MAX_DETECTIONS=500

# Performance settings
WORKER_PROCESSES=4
MAX_CONNECTIONS=1000
REQUEST_TIMEOUT=300

# Security settings
SESSION_SECRET=your-secret-key
CORS_ORIGINS=https://your-domain.com
RATE_LIMIT=100

# Logging
LOG_LEVEL=info
LOG_FILE=/app/logs/app.log
LOG_MAX_SIZE=100MB
LOG_MAX_FILES=10
```

### Application Configuration
```javascript
// Production configuration
const config = {
    server: {
        port: process.env.PORT || 8080,
        host: process.env.HOST || '0.0.0.0',
        workers: process.env.WORKER_PROCESSES || 4
    },
    model: {
        name: process.env.MODEL_NAME || 'yolo11x.pt',
        path: process.env.MODEL_PATH || './models',
        confThreshold: parseFloat(process.env.CONF_THRESHOLD) || 0.50,
        iouThreshold: parseFloat(process.env.IOU_THRESHOLD) || 0.15
    },
    security: {
        sessionSecret: process.env.SESSION_SECRET,
        corsOrigins: process.env.CORS_ORIGINS?.split(',') || [],
        rateLimit: parseInt(process.env.RATE_LIMIT) || 100
    },
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        file: process.env.LOG_FILE || './logs/app.log'
    }
};
```

## 🚀 Deployment Scripts

### Automated Deployment Script
```bash
#!/bin/bash
# deploy.sh - Automated deployment script

set -e

# Configuration
APP_NAME="object-detection-poc"
APP_DIR="/opt/$APP_NAME"
SERVICE_NAME="object-detection"
BACKUP_DIR="/opt/backups"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   log_error "This script should not be run as root"
   exit 1
fi

# Create backup
create_backup() {
    log_info "Creating backup..."
    sudo mkdir -p $BACKUP_DIR
    if [ -d "$APP_DIR" ]; then
        sudo cp -r $APP_DIR $BACKUP_DIR/backup-$(date +%Y%m%d-%H%M%S)
    fi
}

# Install dependencies
install_dependencies() {
    log_info "Installing system dependencies..."
    sudo apt update
    sudo apt install -y python3 python3-pip python3-venv nodejs npm git nginx
}

# Deploy application
deploy_app() {
    log_info "Deploying application..."
    
    # Create application directory
    sudo mkdir -p $APP_DIR
    sudo chown $USER:$USER $APP_DIR
    
    # Clone or update repository
    if [ -d "$APP_DIR/.git" ]; then
        cd $APP_DIR
        git pull origin main
    else
        git clone <repository-url> $APP_DIR
        cd $APP_DIR
    fi
    
    # Install Node.js dependencies
    npm install --production
    
    # Set up Python environment
    cd python_backend
    python3 -m venv python_env
    source python_env/bin/activate
    pip install -r requirements.txt
    cd ..
    
    # Build application
    npm run build:prod
}

# Configure systemd service
configure_service() {
    log_info "Configuring systemd service..."
    
    sudo tee /etc/systemd/system/$SERVICE_NAME.service > /dev/null <<EOF
[Unit]
Description=Object Detection PoC Electron App
After=network.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$APP_DIR
ExecStart=/usr/bin/node main.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=8080

[Install]
WantedBy=multi-user.target
EOF

    sudo systemctl daemon-reload
    sudo systemctl enable $SERVICE_NAME
}

# Configure Nginx
configure_nginx() {
    log_info "Configuring Nginx..."
    
    sudo tee /etc/nginx/sites-available/$APP_NAME > /dev/null <<EOF
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOF

    sudo ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
    sudo nginx -t
    sudo systemctl reload nginx
}

# Start services
start_services() {
    log_info "Starting services..."
    sudo systemctl start $SERVICE_NAME
    sudo systemctl start nginx
}

# Main deployment process
main() {
    log_info "Starting deployment process..."
    
    create_backup
    install_dependencies
    deploy_app
    configure_service
    configure_nginx
    start_services
    
    log_info "Deployment completed successfully!"
    log_info "Application is running at http://your-domain.com"
}

# Run main function
main "$@"
```

### Update Script
```bash
#!/bin/bash
# update.sh - Application update script

set -e

APP_DIR="/opt/object-detection-poc"
SERVICE_NAME="object-detection"

log_info() {
    echo -e "\033[0;32m[INFO]\033[0m $1"
}

# Update application
update_app() {
    log_info "Updating application..."
    
    cd $APP_DIR
    
    # Pull latest changes
    git pull origin main
    
    # Update dependencies
    npm install --production
    
    # Update Python dependencies
    cd python_backend
    source python_env/bin/activate
    pip install -r requirements.txt
    cd ..
    
    # Rebuild application
    npm run build:prod
}

# Restart services
restart_services() {
    log_info "Restarting services..."
    sudo systemctl restart $SERVICE_NAME
}

# Main update process
main() {
    update_app
    restart_services
    log_info "Update completed successfully!"
}

main "$@"
```

## 📊 Monitoring and Logging

### Application Monitoring
```python
# Monitoring configuration
import logging
from logging.handlers import RotatingFileHandler
import psutil
import time

# Configure logging
def setup_logging():
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
        handlers=[
            RotatingFileHandler(
                '/app/logs/app.log',
                maxBytes=100*1024*1024,  # 100MB
                backupCount=10
            ),
            logging.StreamHandler()
        ]
    )

# System monitoring
def monitor_system():
    while True:
        cpu_percent = psutil.cpu_percent()
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        logging.info(f"CPU: {cpu_percent}%, Memory: {memory.percent}%, Disk: {disk.percent}%")
        time.sleep(60)
```

### Health Check Endpoint
```python
from fastapi import FastAPI
import psutil

app = FastAPI()

@app.get("/health")
async def health_check():
    """Comprehensive health check endpoint"""
    try:
        # Check system resources
        cpu_percent = psutil.cpu_percent()
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        # Check model availability
        model_loaded = detection_service.model is not None
        
        # Check database connectivity (if applicable)
        db_status = "healthy"  # Implement actual check
        
        status = {
            "status": "healthy",
            "timestamp": time.time(),
            "system": {
                "cpu_percent": cpu_percent,
                "memory_percent": memory.percent,
                "disk_percent": disk.percent
            },
            "services": {
                "model_loaded": model_loaded,
                "database": db_status
            }
        }
        
        # Determine overall health
        if cpu_percent > 90 or memory.percent > 90 or disk.percent > 90:
            status["status"] = "degraded"
        
        if not model_loaded:
            status["status"] = "unhealthy"
        
        return status
        
    except Exception as e:
        return {
            "status": "unhealthy",
            "error": str(e),
            "timestamp": time.time()
        }
```

## 🔒 Security Configuration

### SSL/TLS Configuration
```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload";
    
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

### Firewall Configuration
```bash
# Configure UFW firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## 📈 Performance Optimization

### Production Optimizations
```python
# Production performance settings
import uvicorn
from multiprocessing import cpu_count

if __name__ == "__main__":
    # Use multiple workers for production
    workers = cpu_count()
    
    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=8080,
        workers=workers,
        access_log=True,
        log_level="info"
    )
```

### Caching Configuration
```python
# Redis caching for production
import redis
from functools import wraps

redis_client = redis.Redis(host='localhost', port=6379, db=0)

def cache_result(expiration=300):
    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            cache_key = f"{func.__name__}:{hash(str(args) + str(kwargs))}"
            
            # Try to get from cache
            cached = redis_client.get(cache_key)
            if cached:
                return json.loads(cached)
            
            # Execute function and cache result
            result = await func(*args, **kwargs)
            redis_client.setex(cache_key, expiration, json.dumps(result))
            
            return result
        return wrapper
    return decorator
```

## 🔄 Backup and Recovery

### Backup Script
```bash
#!/bin/bash
# backup.sh - Application backup script

BACKUP_DIR="/opt/backups"
APP_DIR="/opt/object-detection-poc"
DATE=$(date +%Y%m%d-%H%M%S)

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup application files
tar -czf $BACKUP_DIR/app-backup-$DATE.tar.gz -C $APP_DIR .

# Backup configuration files
tar -czf $BACKUP_DIR/config-backup-$DATE.tar.gz /etc/nginx/sites-available/object-detection-poc /etc/systemd/system/object-detection.service

# Cleanup old backups (keep last 7 days)
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_DIR/app-backup-$DATE.tar.gz"
```

### Recovery Script
```bash
#!/bin/bash
# restore.sh - Application recovery script

BACKUP_FILE=$1
APP_DIR="/opt/object-detection-poc"

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: $0 <backup-file>"
    exit 1
fi

# Stop services
sudo systemctl stop object-detection

# Restore application files
tar -xzf $BACKUP_FILE -C $APP_DIR

# Restart services
sudo systemctl start object-detection

echo "Recovery completed successfully!"
```

## 🚨 Troubleshooting

### Common Deployment Issues

#### 1. Service Won't Start
```bash
# Check service status
sudo systemctl status object-detection

# Check logs
sudo journalctl -u object-detection -f

# Check configuration
sudo systemctl daemon-reload
```

#### 2. Port Already in Use
```bash
# Find process using port
sudo lsof -i :8080

# Kill process
sudo kill -9 <PID>

# Or change port in configuration
```

#### 3. Model Loading Issues
```bash
# Check model file
ls -la /opt/object-detection-poc/python_backend/yolo11x.pt

# Check Python environment
source /opt/object-detection-poc/python_backend/python_env/bin/activate
python -c "from ultralytics import YOLO; YOLO('yolo11x.pt')"
```

---

*This deployment guide provides comprehensive instructions for deploying the Object Detection PoC Electron application to production environments. Follow these guidelines to ensure a successful and secure deployment.*
