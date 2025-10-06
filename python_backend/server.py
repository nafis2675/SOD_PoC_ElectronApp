"""
Object Detection Electron Server
Optimized FastAPI server for Electron integration
"""

import uvicorn
import sys
import os
from pathlib import Path
import asyncio
import logging

# Configure logging for Electron
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout)
    ]
)

# Add current directory to path for imports
current_dir = Path(__file__).parent
sys.path.insert(0, str(current_dir))

# Check if running in Electron mode
ELECTRON_MODE = os.getenv('ELECTRON_MODE', '0') == '1'
DEFAULT_PORT = int(os.getenv('PORT', '8080'))

def setup_electron_environment():
    """Setup environment variables and paths for Electron"""
    if ELECTRON_MODE:
        print("Running in Electron desktop mode")
        
        # Ensure model file exists
        model_path = current_dir / 'yolo11x.pt'
        if not model_path.exists():
            # Try alternative locations
            alt_paths = [
                current_dir / '..' / 'yolo11x.pt',
                Path(sys.executable).parent.parent / 'yolo11x.pt'
            ]
            
            for alt_path in alt_paths:
                if alt_path.exists():
                    print(f"Found YOLO model at: {alt_path}")
                    os.environ['YOLO_MODEL_PATH'] = str(alt_path)
                    break
            else:
                print("Warning: YOLO model file not found!")
                print(f"Expected locations: {[str(p) for p in [model_path] + alt_paths]}")
        else:
            print(f"YOLO model found at: {model_path}")
            os.environ['YOLO_MODEL_PATH'] = str(model_path)
    else:
        print("Running in web mode")

def create_app():
    """Create and configure FastAPI app"""
    try:
        # Import the main app after environment setup
        from app_electron import create_electron_app
        app = create_electron_app(electron_mode=ELECTRON_MODE)
        
        print("FastAPI app created successfully")
        return app
        
    except ImportError as e:
        print(f"Failed to import app_electron: {e}")
        print("Falling back to original app...")
        
        try:
            from app import app
            print("Loaded original app as fallback")
            return app
        except ImportError as e2:
            print(f"Failed to import fallback app: {e2}")
            raise e2

async def check_dependencies():
    """Check if all required dependencies are available"""
    required_packages = [
        'fastapi',
        'uvicorn',
        'ultralytics',
        'opencv-python',
        'pillow',
        'numpy'
    ]
    
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package.replace('-', '_'))
            print(f"[OK] {package}")
        except ImportError:
            missing_packages.append(package)
            print(f"[MISSING] {package}")
    
    if missing_packages:
        print(f"\nMissing packages: {', '.join(missing_packages)}")
        print("Please install missing packages with:")
        print(f"pip install {' '.join(missing_packages)}")
        return False
    
    print("\nAll dependencies satisfied")
    return True

def get_server_config():
    """Get server configuration for Electron"""
    return {
        "host": "127.0.0.1",  # Only localhost for security
        "port": DEFAULT_PORT,
        "log_level": "info" if ELECTRON_MODE else "info",
        "access_log": not ELECTRON_MODE,  # Reduce logging in Electron
        "reload": False,  # Never reload in production
        "workers": 1,  # Single worker for Electron
    }

async def startup_sequence():
    """Perform startup sequence with error handling"""
    print("Starting Object Detection Server...")
    print(f"Python version: {sys.version}")
    print(f"Working directory: {os.getcwd()}")
    print(f"Script path: {__file__}")
    
    # Setup environment
    setup_electron_environment()
    
    # Check dependencies
    deps_ok = await check_dependencies()
    if not deps_ok and ELECTRON_MODE:
        print("Dependencies check failed - continuing anyway for Electron")
    
    return True

def main():
    """Main entry point"""
    try:
        # Run startup sequence
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        startup_ready = loop.run_until_complete(startup_sequence())
        
        if not startup_ready:
            sys.exit(1)
        
        # Create FastAPI app
        app = create_app()
        
        # Get server configuration
        config = get_server_config()
        
        print(f"Starting server on {config['host']}:{config['port']}")
        print("Press Ctrl+C to stop the server")
        
        # Run the server
        uvicorn.run(
            app,
            host=config["host"],
            port=config["port"],
            log_level=config["log_level"],
            access_log=config["access_log"],
            reload=config["reload"],
            workers=config["workers"]
        )
        
    except KeyboardInterrupt:
        print("\nServer stopped by user")
    except Exception as e:
        print(f"Server error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()
