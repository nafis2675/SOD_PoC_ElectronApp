"""
Object Detection FastAPI App - Electron Optimized Version
Enhanced for desktop application integration
"""

from fastapi import FastAPI, File, UploadFile, HTTPException, Form, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, JSONResponse
from starlette.requests import Request
from fastapi.middleware.cors import CORSMiddleware

import cv2
import numpy as np
from PIL import Image
import io
import base64
import json
from ultralytics import YOLO
from collections import Counter
from typing import List, Dict, Any, Optional
import os
import tempfile
from pathlib import Path
import socket
import ipaddress
import asyncio
import time
import logging
import uuid
import threading

# Desktop-specific configurations
DESKTOP_CONFIG = {
    "title": "Object Detection PoC - Desktop Edition",
    "description": "Desktop YOLO-based Object Detection Application",
    "version": "1.0.0-desktop",
    "disable_network_features": True,
    "optimize_for_desktop": True
}

def create_electron_app(electron_mode: bool = True) -> FastAPI:
    """Create FastAPI app optimized for Electron"""
    
    # Initialize FastAPI app with desktop configuration
    app = FastAPI(
        title=DESKTOP_CONFIG["title"],
        description=DESKTOP_CONFIG["description"],
        version=DESKTOP_CONFIG["version"]
    )

    # CORS middleware for Electron
    if electron_mode:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=["http://127.0.0.1:*", "http://localhost:*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    # Setup static files and templates
    current_dir = Path(__file__).parent
    static_dir = current_dir / "static"
    templates_dir = current_dir / "templates"
    
    if static_dir.exists():
        app.mount("/static", StaticFiles(directory=str(static_dir)), name="static")
        print(f"Static files mounted from: {static_dir}")
    else:
        print(f"Static directory not found: {static_dir}")

    if templates_dir.exists():
        templates = Jinja2Templates(directory=str(templates_dir))
        print(f"Templates loaded from: {templates_dir}")
    else:
        print(f"Templates directory not found: {templates_dir}")
        # Create a minimal template system
        templates = None

    # Enhanced session manager for desktop
    class DesktopSessionManager:
        def __init__(self):
            self.sessions = {}
            self.lock = threading.Lock()
            self.max_sessions = 10  # Limit for desktop app
            
        def create_session(self) -> str:
            with self.lock:
                # Clean up old sessions if at limit
                if len(self.sessions) >= self.max_sessions:
                    self.cleanup_old_sessions(max_age_hours=1)
                    
                session_id = str(uuid.uuid4())
                self.sessions[session_id] = {
                    "image1": None,
                    "image2": None,
                    "created_at": time.time(),
                    "desktop_mode": True
                }
                return session_id
        
        def get_session(self, session_id: str) -> Dict:
            with self.lock:
                return self.sessions.get(session_id, {})
        
        def update_session(self, session_id: str, key: str, value: Any):
            with self.lock:
                if session_id not in self.sessions:
                    self.sessions[session_id] = {
                        "image1": None,
                        "image2": None,
                        "created_at": time.time(),
                        "desktop_mode": True
                    }
                self.sessions[session_id][key] = value
        
        def reset_session(self, session_id: str):
            with self.lock:
                if session_id in self.sessions:
                    self.sessions[session_id] = {
                        "image1": None,
                        "image2": None,
                        "created_at": time.time(),
                        "desktop_mode": True
                    }
        
        def cleanup_old_sessions(self, max_age_hours: int = 4):
            """More aggressive cleanup for desktop"""
            with self.lock:
                current_time = time.time()
                cutoff_time = current_time - (max_age_hours * 3600)
                
                sessions_to_remove = [
                    session_id for session_id, data in self.sessions.items()
                    if data.get("created_at", 0) < cutoff_time
                ]
                
                for session_id in sessions_to_remove:
                    del self.sessions[session_id]
                
                return len(sessions_to_remove)

    # Initialize session manager
    session_manager = DesktopSessionManager()

    # Enhanced video processing for desktop
    class DesktopVideoManager:
        def __init__(self):
            self.active_connections: Dict[str, WebSocket] = {}
            self.processing_flags: Dict[str, bool] = {}
            self.performance_stats: Dict[str, Any] = {}
            
        async def connect(self, websocket: WebSocket, client_id: str):
            await websocket.accept()
            self.active_connections[client_id] = websocket
            self.processing_flags[client_id] = False
            self.performance_stats[client_id] = {
                "frames_processed": 0,
                "start_time": time.time(),
                "last_frame_time": time.time()
            }
            print(f"Desktop client connected: {client_id}")
            
        def disconnect(self, client_id: str):
            if client_id in self.active_connections:
                del self.active_connections[client_id]
            if client_id in self.processing_flags:
                del self.processing_flags[client_id]
            if client_id in self.performance_stats:
                stats = self.performance_stats[client_id]
                duration = time.time() - stats["start_time"]
                fps = stats["frames_processed"] / duration if duration > 0 else 0
                print(f"Desktop client disconnected: {client_id} (Processed {stats['frames_processed']} frames, {fps:.1f} FPS)")
                del self.performance_stats[client_id]
                
        async def send_detection_result(self, client_id: str, result: Dict):
            if client_id in self.active_connections:
                try:
                    await self.active_connections[client_id].send_json(result)
                    
                    # Update performance stats
                    if client_id in self.performance_stats:
                        self.performance_stats[client_id]["frames_processed"] += 1
                        self.performance_stats[client_id]["last_frame_time"] = time.time()
                except:
                    self.disconnect(client_id)

    video_manager = DesktopVideoManager()

    # Enhanced object detection service for desktop
    class DesktopObjectDetectionService:
        def __init__(self):
            self.model = None
            self.model_path = self._find_model_file()
            self.model_name = "yolo11x.pt"
            self.load_model()
        
        def _find_model_file(self) -> Path:
            """Find YOLO model file in various locations"""
            possible_paths = [
                Path(os.getenv('YOLO_MODEL_PATH', '')),
                Path(__file__).parent / 'yolo11x.pt',
                Path(__file__).parent / '..' / 'yolo11x.pt',
                Path.cwd() / 'yolo11x.pt',
                Path.cwd() / 'python_backend' / 'yolo11x.pt'
            ]
            
            for path in possible_paths:
                if path.exists() and path.is_file():
                    print(f"Found YOLO model: {path}")
                    return path
            
            # If not found, use default name and let YOLO handle it
            print(f"YOLO model not found in expected locations: {[str(p) for p in possible_paths]}")
            return Path('yolo11x.pt')
        
        def load_model(self):
            """Load YOLO model with error handling"""
            try:
                model_path = str(self.model_path) if self.model_path.exists() else self.model_name
                print(f"Loading YOLO model: {model_path}")
                
                self.model = YOLO(model_path)
                print("YOLO model loaded successfully!")
                print(f"Model classes: {len(self.model.names)} classes available")
                
                # Desktop optimization: warm up the model
                self._warm_up_model()
                
            except Exception as e:
                print(f"Error loading YOLO model: {str(e)}")
                print("This might be due to:")
                print("1. Missing model file (yolo11x.pt)")
                print("2. Insufficient memory")
                print("3. Missing dependencies")
                raise e
        
        def _warm_up_model(self):
            """Warm up model with a dummy prediction"""
            try:
                dummy_image = np.zeros((640, 640, 3), dtype=np.uint8)
                self.model.predict(dummy_image, verbose=False)
                print("Model warmed up successfully")
            except Exception as e:
                print(f"Model warm-up failed: {e}")
        
        def detect_objects(self, image: Image.Image, conf_threshold: float = 0.50, 
                          iou_threshold: float = 0.15, max_detection: int = 50) -> Any:
            """Enhanced object detection optimized for desktop"""
            if self.model is None:
                raise HTTPException(status_code=500, detail="Model not loaded")
            
            # Convert PIL to numpy array
            image_array = np.array(image)
            
            # Desktop optimization: use optimal image size
            optimal_size = 640 if max_detection <= 100 else 800
            
            # Run inference with desktop-optimized parameters
            results = self.model.predict(
                source=image_array,
                conf=conf_threshold,
                iou=iou_threshold,
                imgsz=optimal_size,
                max_det=max_detection,
                show_labels=True,
                show_conf=False,
                agnostic_nms=True,
                verbose=False,  # Reduce output for desktop
                device='cpu'  # Force CPU for consistency
            )
            
            return results

        def analyze_detections(self, results: Any) -> tuple:
            """Analyze detection results with enhanced error handling"""
            detections = []
            class_counts = Counter()
            
            try:
                for r in results:
                    boxes = r.boxes
                    if boxes is not None:
                        for i, box in enumerate(boxes):
                            try:
                                # Get class name and confidence
                                class_id = int(box.cls.cpu().numpy()[0])
                                class_name = self.model.names[class_id]
                                confidence = float(box.conf.cpu().numpy()[0])
                                
                                # Get bounding box coordinates
                                x1, y1, x2, y2 = box.xyxy.cpu().numpy()[0]
                                
                                detection_info = {
                                    'class_name': class_name,
                                    'confidence': confidence,
                                    'bbox': [float(x1), float(y1), float(x2), float(y2)],
                                    'area': float((x2-x1) * (y2-y1))
                                }
                                detections.append(detection_info)
                                class_counts[class_name] += 1
                                
                            except Exception as e:
                                print(f"Error processing detection {i}: {e}")
                                continue
            except Exception as e:
                print(f"Error analyzing detections: {e}")
                raise HTTPException(status_code=500, detail=f"Detection analysis failed: {str(e)}")
            
            return detections, dict(class_counts)
        
        def create_detection_report(self, detections: List[Dict], class_counts: Dict, image_name: str) -> Dict:
            """Create enhanced detection report for desktop"""
            return {
                'image_name': image_name,
                'total_objects': len(detections),
                'unique_classes': len(class_counts),
                'class_counts': class_counts,
                'detections': detections,
                'desktop_mode': True,
                'timestamp': time.time()
            }
        
        def compare_images(self, detections1: List[Dict], class_counts1: Dict, 
                          detections2: List[Dict], class_counts2: Dict) -> Dict:
            """Enhanced image comparison for desktop"""
            total1 = len(detections1)
            total2 = len(detections2)
            
            all_classes = set(class_counts1.keys()) | set(class_counts2.keys())
            class_changes = {}
            
            for class_name in all_classes:
                count1 = class_counts1.get(class_name, 0)
                count2 = class_counts2.get(class_name, 0)
                change = count2 - count1
                class_changes[class_name] = {
                    'image1': count1,
                    'image2': count2,
                    'change': change
                }
            
            new_classes = set(class_counts2.keys()) - set(class_counts1.keys())
            removed_classes = set(class_counts1.keys()) - set(class_counts2.keys())
            
            return {
                'total_objects': {'image1': total1, 'image2': total2, 'change': total2 - total1},
                'class_changes': class_changes,
                'new_classes': list(new_classes),
                'removed_classes': list(removed_classes),
                'desktop_mode': True,
                'comparison_timestamp': time.time()
            }
        
        def get_annotated_image(self, image: Image.Image, results: Any) -> str:
            """Get base64 encoded annotated image with desktop optimizations"""
            try:
                # Get annotated image from YOLO results
                for r in results:
                    annotated_array = r.plot()
                    # Convert BGR to RGB
                    annotated_array_rgb = annotated_array[..., ::-1]
                    annotated_image = Image.fromarray(annotated_array_rgb)
                    
                    # Desktop optimization: higher quality for single images
                    buffered = io.BytesIO()
                    annotated_image.save(buffered, format="JPEG", quality=95, optimize=True)
                    img_str = base64.b64encode(buffered.getvalue()).decode()
                    return f"data:image/jpeg;base64,{img_str}"
                
                return ""
            except Exception as e:
                print(f"Error creating annotated image: {e}")
                return ""
        
        def process_video_frame(self, frame_data: str, conf_threshold: float = 0.50, 
                               iou_threshold: float = 0.15, max_detection: int = 100) -> Dict:
            """Process video frame optimized for desktop performance"""
            try:
                # Decode base64 frame
                if "data:image" in frame_data:
                    frame_data = frame_data.split(",")[1]
                
                frame_bytes = base64.b64decode(frame_data)
                pil_image = Image.open(io.BytesIO(frame_bytes))
                
                # Convert to RGB if necessary
                if pil_image.mode != 'RGB':
                    pil_image = pil_image.convert('RGB')
                
                # Desktop optimization: adaptive resizing
                original_size = pil_image.size
                max_size = 512  # Balanced size for desktop performance
                if max(original_size) > max_size:
                    ratio = max_size / max(original_size)
                    new_size = (int(original_size[0] * ratio), int(original_size[1] * ratio))
                    pil_image = pil_image.resize(new_size, Image.LANCZOS)
                
                # Convert to numpy for processing
                image_array = np.array(pil_image)
                
                # Run detection with desktop-optimized parameters
                results = self.model.predict(
                    source=image_array,
                    conf=conf_threshold,
                    iou=iou_threshold,
                    imgsz=512,
                    max_det=max_detection,
                    show_labels=False,
                    show_conf=False,
                    agnostic_nms=True,
                    verbose=False,
                    half=False,
                    device='cpu'
                )
                
                # Analyze results with scaling factor
                detections, class_counts = self.analyze_detections_with_scaling(
                    results, original_size, pil_image.size
                )
                
                return {
                    "success": True,
                    "detections": detections,
                    "class_counts": class_counts,
                    "total_objects": len(detections),
                    "timestamp": time.time(),
                    "desktop_mode": True
                }
                
            except Exception as e:
                print(f"Video frame processing error: {e}")
                return {
                    "success": False,
                    "error": str(e),
                    "timestamp": time.time(),
                    "desktop_mode": True
                }
        
        def analyze_detections_with_scaling(self, results: Any, original_size: tuple, processed_size: tuple) -> tuple:
            """Analyze detection results and scale coordinates back to original size"""
            detections = []
            class_counts = Counter()
            
            scale_x = original_size[0] / processed_size[0] if processed_size[0] > 0 else 1
            scale_y = original_size[1] / processed_size[1] if processed_size[1] > 0 else 1
            
            for r in results:
                boxes = r.boxes
                if boxes is not None:
                    for i, box in enumerate(boxes):
                        try:
                            # Get class name and confidence
                            class_id = int(box.cls.cpu().numpy()[0])
                            class_name = self.model.names[class_id]
                            confidence = float(box.conf.cpu().numpy()[0])
                            
                            # Get bounding box coordinates and scale back to original size
                            x1, y1, x2, y2 = box.xyxy.cpu().numpy()[0]
                            x1 *= scale_x
                            y1 *= scale_y
                            x2 *= scale_x
                            y2 *= scale_y
                            
                            detection_info = {
                                'class_name': class_name,
                                'confidence': confidence,
                                'bbox': [float(x1), float(y1), float(x2), float(y2)],
                                'area': float((x2-x1) * (y2-y1))
                            }
                            detections.append(detection_info)
                            class_counts[class_name] += 1
                            
                        except Exception as e:
                            print(f"Error processing scaled detection {i}: {e}")
                            continue
            
            return detections, dict(class_counts)
            
        def compare_images(self, detections1: List[Dict], class_counts1: Dict, 
                          detections2: List[Dict], class_counts2: Dict) -> Dict:
            """Compare detection results between two images"""
            try:
                # Calculate totals
                total1 = sum(class_counts1.values())
                total2 = sum(class_counts2.values())
                
                # Class analysis
                classes1 = set(class_counts1.keys())
                classes2 = set(class_counts2.keys())
                
                common_classes = classes1.intersection(classes2)
                new_classes = list(classes2 - classes1)
                removed_classes = list(classes1 - classes2)
                
                # Detailed comparisons
                class_changes = {}
                for class_name in common_classes:
                    count1 = class_counts1.get(class_name, 0)
                    count2 = class_counts2.get(class_name, 0)
                    change = count2 - count1
                    class_changes[class_name] = {
                        "image1_count": count1,
                        "image2_count": count2,
                        "change": change,
                        "change_percentage": (change / count1 * 100) if count1 > 0 else (100 if count2 > 0 else 0)
                    }
                
                # Overall statistics
                total_change = total2 - total1
                total_change_percentage = (total_change / total1 * 100) if total1 > 0 else (100 if total2 > 0 else 0)
                
                return {
                    "total_objects": {
                        "image1": total1,
                        "image2": total2,
                        "change": total_change,
                        "change_percentage": total_change_percentage
                    },
                    "unique_classes": {
                        "image1": len(classes1),
                        "image2": len(classes2),
                        "common": len(common_classes)
                    },
                    "new_classes": new_classes,
                    "removed_classes": removed_classes,
                    "class_changes": class_changes,
                    "summary": self._generate_comparison_summary(
                        total_change, new_classes, removed_classes, class_changes
                    )
                }
                
            except Exception as e:
                print(f"Error comparing images: {e}")
                return {
                    "error": str(e),
                    "total_objects": {"image1": 0, "image2": 0, "change": 0},
                    "summary": "Error occurred during comparison"
                }
        
        def _generate_comparison_summary(self, total_change: int, new_classes: List[str], 
                                       removed_classes: List[str], class_changes: Dict) -> str:
            """Generate a human-readable summary of the comparison"""
            summary_parts = []
            
            if total_change > 0:
                summary_parts.append(f"Added {total_change} objects overall")
            elif total_change < 0:
                summary_parts.append(f"Removed {abs(total_change)} objects overall")
            else:
                summary_parts.append("Total object count remained the same")
            
            if new_classes:
                summary_parts.append(f"New object types: {', '.join(new_classes)}")
            
            if removed_classes:
                summary_parts.append(f"Missing object types: {', '.join(removed_classes)}")
            
            # Highlight significant changes
            significant_changes = []
            for class_name, change_info in class_changes.items():
                if abs(change_info["change"]) >= 2 or abs(change_info["change_percentage"]) >= 50:
                    if change_info["change"] > 0:
                        significant_changes.append(f"More {class_name} (+{change_info['change']})")
                    else:
                        significant_changes.append(f"Fewer {class_name} ({change_info['change']})")
            
            if significant_changes:
                summary_parts.append("Significant changes: " + ", ".join(significant_changes))
            
            return ". ".join(summary_parts) + "." if summary_parts else "No notable changes detected."

    # Initialize the detection service
    try:
        detection_service = DesktopObjectDetectionService()
        print("Desktop Object Detection Service initialized")
    except Exception as e:
        print(f"Failed to initialize detection service: {e}")
        # Create a dummy service that returns errors
        class DummyDetectionService:
            def __init__(self):
                self.model = None
            
            def detect_objects(self, *args, **kwargs):
                raise HTTPException(status_code=503, detail="Detection service unavailable. Model loading failed.")
        
        detection_service = DummyDetectionService()

    # Enhanced startup event for desktop
    @app.on_event("startup")
    async def startup_event():
        """Initialize desktop-optimized services"""
        print("Desktop Object Detection App starting...")
        
        # Start periodic session cleanup task (more aggressive for desktop)
        asyncio.create_task(periodic_session_cleanup())
        
        print("Desktop services initialized")

    async def periodic_session_cleanup():
        """More frequent session cleanup for desktop"""
        while True:
            try:
                await asyncio.sleep(1800)  # Run every 30 minutes
                removed_count = session_manager.cleanup_old_sessions(max_age_hours=2)
                if removed_count > 0:
                    print(f"Cleaned up {removed_count} old desktop sessions")
            except Exception as e:
                print(f"Error in session cleanup: {e}")
                await asyncio.sleep(300)

    # Route handlers (using the same structure as original but with desktop optimizations)
    
    @app.get("/", response_class=HTMLResponse)
    async def landing_page(request: Request):
        """Serve the landing page optimized for desktop"""
        if templates:
            return templates.TemplateResponse("landing.html", {
                "request": request,
                "desktop_mode": True,
                "app_version": DESKTOP_CONFIG["version"]
            })
        else:
            # Fallback HTML if templates not available
            return HTMLResponse("""
            <!DOCTYPE html>
            <html>
            <head>
                <title>Object Detection PoC - Desktop</title>
                <meta charset="UTF-8">
            </head>
            <body>
                <h1>Object Detection PoC - Desktop Edition</h1>
                <p>Desktop application is starting...</p>
                <script>
                    setTimeout(() => {
                        window.location.href = '/image-comparison';
                    }, 2000);
                </script>
            </body>
            </html>
            """)

    @app.post("/create-session")
    async def create_session():
        """Create a new session for desktop usage"""
        session_id = session_manager.create_session()
        return JSONResponse({
            "success": True,
            "session_id": session_id,
            "message": "Desktop session created successfully",
            "desktop_mode": True
        })

    @app.get("/image-comparison", response_class=HTMLResponse)
    async def image_comparison(request: Request):
        """Serve the image comparison page for desktop"""
        if templates:
            return templates.TemplateResponse("index.html", {
                "request": request,
                "desktop_mode": True
            })
        else:
            return HTMLResponse("<h1>Image Comparison Mode</h1><p>Templates not available</p>")

    @app.get("/video-detection", response_class=HTMLResponse)
    async def video_detection(request: Request):
        """Serve the video detection page for desktop"""
        if templates:
            return templates.TemplateResponse("index.html", {
                "request": request,
                "desktop_mode": True
            })
        else:
            return HTMLResponse("<h1>Video Detection Mode</h1><p>Templates not available</p>")

    @app.get("/tracking-dashboard", response_class=HTMLResponse)
    async def tracking_dashboard(request: Request):
        """Serve the object tracking dashboard for desktop"""
        if templates:
            return templates.TemplateResponse("tracking_dashboard.html", {
                "request": request,
                "desktop_mode": True
            })
        else:
            return HTMLResponse("<h1>Tracking Dashboard</h1><p>Templates not available</p>")

    @app.get("/live-tracking", response_class=HTMLResponse)
    async def live_tracking(request: Request):
        """Serve the live tracking monitor for desktop"""
        if templates:
            return templates.TemplateResponse("live_tracking.html", {
                "request": request,
                "desktop_mode": True
            })
        else:
            return HTMLResponse("<h1>Live Tracking</h1><p>Templates not available</p>")

    # Enhanced health check for desktop
    @app.get("/health")
    async def health_check():
        """Enhanced health check for desktop application"""
        return {
            "status": "healthy",
            "desktop_mode": True,
            "model_loaded": detection_service.model is not None,
            "active_sessions": len(session_manager.sessions),
            "active_video_connections": len(video_manager.active_connections),
            "version": DESKTOP_CONFIG["version"],
            "timestamp": time.time()
        }

    # Detection endpoints
    @app.post("/detect/{image_number}")
    async def detect_objects_numbered(
        image_number: int,
        image: UploadFile = File(...),
        conf_threshold: float = Form(0.50),
        iou_threshold: float = Form(0.15),
        max_detection: int = Form(500),
        session_id: str = Form(...)
    ):
        """Detect objects in uploaded image (for two-image workflow)"""
        if image_number not in [1, 2]:
            raise HTTPException(status_code=400, detail="Image number must be 1 or 2")
        
        # Validate session exists
        session_data = session_manager.get_session(session_id)
        if not session_data:
            raise HTTPException(status_code=404, detail="Session not found. Please create a new session.")
        
        try:
            # Read and process image
            image_data = await image.read()
            pil_image = Image.open(io.BytesIO(image_data))
            
            # Convert to RGB if necessary
            if pil_image.mode != 'RGB':
                pil_image = pil_image.convert('RGB')
            
            # Detect objects
            results = detection_service.detect_objects(
                pil_image, conf_threshold, iou_threshold, max_detection
            )
            
            # Analyze results
            detections, class_counts = detection_service.analyze_detections(results)
            
            # Create report
            report = detection_service.create_detection_report(
                detections, class_counts, f"Image {image_number}: {image.filename or 'uploaded_image'}"
            )
            
            # Get annotated image
            annotated_image_b64 = detection_service.get_annotated_image(pil_image, results)
            
            # Convert original image to base64
            buffered = io.BytesIO()
            pil_image.save(buffered, format="JPEG", quality=90)
            original_image_b64 = base64.b64encode(buffered.getvalue()).decode()
            
            # Store result
            result = {
                "report": report,
                "original_image": f"data:image/jpeg;base64,{original_image_b64}",
                "annotated_image": annotated_image_b64,
                "parameters": {
                    "conf_threshold": conf_threshold,
                    "iou_threshold": iou_threshold,
                    "max_detection": max_detection
                },
                "detections": detections,
                "class_counts": class_counts
            }
            
            session_manager.update_session(session_id, f"image{image_number}", result)
            
            # Get updated session data for comparison check
            updated_session = session_manager.get_session(session_id)
            
            return JSONResponse({
                "success": True,
                **result,
                "ready_for_comparison": updated_session.get("image1") is not None and updated_session.get("image2") is not None,
                "session_id": session_id
            })
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

    @app.post("/detect-base64/{image_number}")
    async def detect_objects_base64_numbered(image_number: int, request: Request):
        """Detect objects in base64 encoded image (for camera/paste functionality)"""
        if image_number not in [1, 2]:
            raise HTTPException(status_code=400, detail="Image number must be 1 or 2")
        
        try:
            body = await request.json()
            image_data = body.get("image")
            conf_threshold = body.get("conf_threshold", 0.50)
            iou_threshold = body.get("iou_threshold", 0.15)
            max_detection = body.get("max_detection", 500)
            session_id = body.get("session_id")
            
            if not image_data:
                raise HTTPException(status_code=400, detail="No image data provided")
            
            if not session_id:
                raise HTTPException(status_code=400, detail="Session ID required")
            
            # Validate session exists
            session_data = session_manager.get_session(session_id)
            if not session_data:
                raise HTTPException(status_code=404, detail="Session not found. Please create a new session.")
            
            # Remove data URL prefix if present
            if "data:image" in image_data:
                image_data = image_data.split(",")[1]
            
            # Decode base64 image
            image_bytes = base64.b64decode(image_data)
            pil_image = Image.open(io.BytesIO(image_bytes))
            
            # Convert to RGB if necessary
            if pil_image.mode != 'RGB':
                pil_image = pil_image.convert('RGB')
            
            # Detect objects
            results = detection_service.detect_objects(
                pil_image, conf_threshold, iou_threshold, max_detection
            )
            
            # Analyze results
            detections, class_counts = detection_service.analyze_detections(results)
            
            # Create report
            report = detection_service.create_detection_report(
                detections, class_counts, f"Image {image_number}: captured_image"
            )
            
            # Get annotated image
            annotated_image_b64 = detection_service.get_annotated_image(pil_image, results)
            
            # Store result
            result = {
                "report": report,
                "original_image": f"data:image/jpeg;base64,{image_data}",
                "annotated_image": annotated_image_b64,
                "parameters": {
                    "conf_threshold": conf_threshold,
                    "iou_threshold": iou_threshold,
                    "max_detection": max_detection
                },
                "detections": detections,
                "class_counts": class_counts
            }
            
            session_manager.update_session(session_id, f"image{image_number}", result)
            
            # Get updated session data for comparison check
            updated_session = session_manager.get_session(session_id)
            
            return JSONResponse({
                "success": True,
                **result,
                "ready_for_comparison": updated_session.get("image1") is not None and updated_session.get("image2") is not None,
                "session_id": session_id
            })
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")

    @app.post("/create-session")
    async def create_new_session():
        """Create a new session for workflow management"""
        try:
            session_id = session_manager.create_session()
            return JSONResponse({
                "success": True,
                "session_id": session_id,
                "message": "New session created successfully"
            })
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Session creation failed: {str(e)}")

    @app.post("/reset-workflow")
    async def reset_workflow(request: Request):
        """Reset the workflow to start fresh"""
        try:
            body = await request.json()
            session_id = body.get("session_id")
            
            if not session_id:
                raise HTTPException(status_code=400, detail="Session ID required")
            
            # Reset the session
            session_manager.reset_session(session_id)
            
            return JSONResponse({
                "success": True,
                "message": "Workflow reset successfully",
                "session_id": session_id
            })
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Reset workflow failed: {str(e)}")

    @app.post("/compare")
    async def compare_images(request: Request):
        """Compare two previously processed images"""
        try:
            body = await request.json()
            session_id = body.get("session_id")
            
            if not session_id:
                raise HTTPException(status_code=400, detail="Session ID required")
            
            # Get session data
            session_data = session_manager.get_session(session_id)
            if not session_data:
                raise HTTPException(status_code=404, detail="Session not found")
            
            if session_data.get("image1") is None or session_data.get("image2") is None:
                raise HTTPException(status_code=400, detail="Need both Image 1 and Image 2 to be processed first")
            
            # Compare detections
            comparison = detection_service.compare_images(
                session_data["image1"]["detections"],
                session_data["image1"]["class_counts"],
                session_data["image2"]["detections"],
                session_data["image2"]["class_counts"]
            )
            
            return JSONResponse({
                "success": True,
                "comparison": comparison,
                "image1": session_data["image1"],
                "image2": session_data["image2"],
                "session_id": session_id
            })
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")
    
    print("Desktop FastAPI app configured successfully")
    return app

# This allows the app to be imported directly if needed
if __name__ == "__main__":
    print("Use server.py to run this application")
    app = create_electron_app()
