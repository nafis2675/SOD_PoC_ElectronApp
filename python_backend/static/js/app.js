// Object Detection App JavaScript - Enhanced with Real-time Video
class ObjectDetectionApp {
    constructor() {
        this.currentStep = 1; // 1 = first image, 2 = second image, 3 = comparison
        this.currentStream = null;
        this.currentMode = 'comparison'; // 'comparison' or 'video'
        this.workflowState = {
            image1: null,
            image2: null,
            comparison: null
        };
        
        // Session management
        this.sessionId = null;
        this.sessionInitialized = false;
        
        // Video-related properties
        this.videoStream = null;
        this.videoCanvas = null;
        this.videoContext = null;
        this.websocket = null;
        this.isVideoProcessing = false;
        this.isProcessingFrame = false;
        this.lastDetectionResult = null;
        this.lastFrameSent = 0;
        this.frameProcessingQueue = [];
        this.fpsCounter = {
            frames: 0,
            lastTime: 0,
            fps: 0
        };
        this.clientId = this.generateClientId();
        
        // Inventory tracking properties
        this.isTracking = false;
        this.baselineObjects = null;
        this.trackingStartTime = null;
        this.trackingHistory = [];
        this.trackingTimer = null;
        this.lastTrackedState = null;
        
        this.init();
    }

    async init() {
        await this.initializeSession();
        this.bindEvents();
        this.updateParameterValues();
        this.setupPasteHandler();
        this.updateWorkflowUI();
    }

    // Session Management Methods
    async initializeSession() {
        try {
            // Try to get existing session from localStorage
            this.sessionId = localStorage.getItem('od_session_id');
            
            if (!this.sessionId) {
                // Create new session if none exists
                await this.createNewSession();
            } else {
                // Verify existing session is still valid
                const isValid = await this.validateSession();
                if (!isValid) {
                    await this.createNewSession();
                }
            }
            
            this.sessionInitialized = true;
            console.log('Session initialized:', this.sessionId);
            
        } catch (error) {
            console.error('Failed to initialize session:', error);
            await this.createNewSession(); // Fallback to new session
        }
    }

    async createNewSession() {
        try {
            const response = await fetch('/create-session', { method: 'POST' });
            const data = await response.json();
            
            if (data.success) {
                this.sessionId = data.session_id;
                localStorage.setItem('od_session_id', this.sessionId);
                console.log('New session created:', this.sessionId);
            } else {
                throw new Error('Failed to create session');
            }
        } catch (error) {
            console.error('Error creating session:', error);
            this.showToast('Failed to initialize session. Please refresh the page.', 'error');
            throw error;
        }
    }

    async validateSession() {
        try {
            const response = await fetch(`/status/${this.sessionId}`);
            return response.ok;
        } catch (error) {
            console.log('Session validation failed:', error);
            return false;
        }
    }

    async ensureSession() {
        if (!this.sessionInitialized || !this.sessionId) {
            await this.initializeSession();
        }
    }

    clearSession() {
        this.sessionId = null;
        this.sessionInitialized = false;
        localStorage.removeItem('od_session_id');
        console.log('Session cleared');
    }

    bindEvents() {
        // Mode selection
        document.querySelectorAll('.mode-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const mode = card.id.replace('-mode', '');
                this.selectMode(mode);
            });
        });

        // File input
        document.getElementById('file-input').addEventListener('change', (e) => {
            this.handleFileUpload(e.target.files[0]);
        });

        // Camera button
        document.getElementById('camera-btn').addEventListener('click', () => {
            this.openCamera();
        });

        // Paste button
        document.getElementById('paste-btn').addEventListener('click', () => {
            this.handlePaste();
        });

        // Camera modal controls
        document.getElementById('capture-btn').addEventListener('click', () => {
            this.capturePhoto();
        });

        document.getElementById('camera-close-btn').addEventListener('click', () => {
            this.closeCamera();
        });

        // Modal close
        document.querySelector('.close').addEventListener('click', () => {
            this.closeCamera();
        });

        // Parameter sliders
        document.getElementById('conf-threshold').addEventListener('input', (e) => {
            document.getElementById('conf-value').textContent = e.target.value;
        });

        document.getElementById('iou-threshold').addEventListener('input', (e) => {
            document.getElementById('iou-value').textContent = e.target.value;
        });

        // New parameter adjustment sliders
        document.getElementById('new-conf-threshold').addEventListener('input', (e) => {
            document.getElementById('new-conf-value').textContent = e.target.value;
        });

        document.getElementById('new-iou-threshold').addEventListener('input', (e) => {
            document.getElementById('new-iou-value').textContent = e.target.value;
        });

        // Workflow navigation buttons
        document.getElementById('continue-btn').addEventListener('click', () => {
            this.continueToNextStep();
        });

        document.getElementById('view-comparison-btn').addEventListener('click', () => {
            this.showComparison();
        });

        // Parameter adjustment buttons
        document.getElementById('adjust-parameters-btn').addEventListener('click', () => {
            this.adjustParameters();
        });

        document.getElementById('skip-adjustment-btn').addEventListener('click', () => {
            this.showResultsSaving();
        });

        document.getElementById('adjust-params-from-comparison-btn').addEventListener('click', () => {
            this.showParameterAdjustment();
        });

        // Results saving buttons
        document.getElementById('download-report-btn').addEventListener('click', () => {
            this.downloadReport();
        });

        document.getElementById('download-images-btn').addEventListener('click', () => {
            this.downloadImages();
        });

        document.getElementById('start-over-btn').addEventListener('click', () => {
            this.resetWorkflow();
        });

        document.getElementById('save-from-comparison-btn').addEventListener('click', () => {
            this.showResultsSaving();
        });

        document.getElementById('restart-workflow-btn').addEventListener('click', () => {
            this.resetWorkflow();
        });

        // Video controls
        document.getElementById('start-video-btn')?.addEventListener('click', () => {
            this.startVideoDetection();
        });

        document.getElementById('stop-video-btn')?.addEventListener('click', () => {
            this.stopVideoDetection();
        });

        document.getElementById('capture-screenshot-btn')?.addEventListener('click', () => {
            this.captureVideoScreenshot();
        });

        document.getElementById('back-to-selection-btn')?.addEventListener('click', () => {
            this.backToModeSelection();
        });

        // Tracking controls
        document.getElementById('start-tracking-btn')?.addEventListener('click', () => {
            this.startTracking();
        });

        document.getElementById('stop-tracking-btn')?.addEventListener('click', () => {
            this.stopTracking();
        });

        document.getElementById('view-tracking-report-btn')?.addEventListener('click', () => {
            this.showTrackingReport();
        });

        document.getElementById('report-modal-close')?.addEventListener('click', () => {
            this.closeTrackingReport();
        });

        document.getElementById('close-report-modal')?.addEventListener('click', () => {
            this.closeTrackingReport();
        });

        document.getElementById('download-tracking-report')?.addEventListener('click', () => {
            this.downloadTrackingReport();
        });

        // Video parameter sliders
        document.getElementById('video-conf-threshold')?.addEventListener('input', (e) => {
            document.getElementById('video-conf-value').textContent = e.target.value;
        });

        document.getElementById('video-iou-threshold')?.addEventListener('input', (e) => {
            document.getElementById('video-iou-value').textContent = e.target.value;
        });

        // Click outside modal to close
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('camera-modal');
            if (e.target === modal) {
                this.closeCamera();
            }
        });
    }

    updateParameterValues() {
        const confSlider = document.getElementById('conf-threshold');
        const iouSlider = document.getElementById('iou-threshold');
        const newConfSlider = document.getElementById('new-conf-threshold');
        const newIouSlider = document.getElementById('new-iou-threshold');
        
        document.getElementById('conf-value').textContent = confSlider.value;
        document.getElementById('iou-value').textContent = iouSlider.value;
        document.getElementById('new-conf-value').textContent = newConfSlider.value;
        document.getElementById('new-iou-value').textContent = newIouSlider.value;
    }

    setupPasteHandler() {
        // Global paste event listener
        document.addEventListener('paste', (e) => {
            const items = e.clipboardData.items;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const blob = items[i].getAsFile();
                    this.handleFileUpload(blob);
                    break;
                }
            }
        });
    }

    updateWorkflowUI() {
        // Update step indicators
        document.querySelectorAll('.step').forEach(step => step.classList.remove('active', 'completed'));
        
        if (this.currentStep >= 1) {
            const step1 = document.getElementById('step1');
            if (this.workflowState.image1) {
                step1.classList.add('completed');
            } else {
                step1.classList.add('active');
            }
        }

        if (this.currentStep >= 2) {
            const step2 = document.getElementById('step2');
            if (this.workflowState.image2) {
                step2.classList.add('completed');
            } else {
                step2.classList.add('active');
            }
        }

        if (this.currentStep >= 3) {
            document.getElementById('step3').classList.add('active');
        }

        // Update step info
        const stepInfo = document.getElementById('step-info');
        const uploadText = document.getElementById('upload-text');
        const cameraText = document.getElementById('camera-text');
        const pasteText = document.getElementById('paste-text');

        if (this.currentStep === 1) {
            const stepTitle = window.translationManager ? window.translationManager.translate('step_1_upload_first') : 'Step 1: Upload First Image';
            const stepDesc = window.translationManager ? window.translationManager.translate('step_1_description') : 'Start by uploading, capturing, or pasting your first image for object detection.';
            stepInfo.innerHTML = `
                <h2><i class="fas fa-arrow-right"></i> ${stepTitle}</h2>
                <p>${stepDesc}</p>
            `;
            uploadText.textContent = window.translationManager ? window.translationManager.translate('upload_first_image') : 'Upload First Image';
            cameraText.textContent = window.translationManager ? window.translationManager.translate('take_first_photo') : 'Take First Photo';
            pasteText.textContent = window.translationManager ? window.translationManager.translate('paste_first_image') : 'Paste First Image';
        } else if (this.currentStep === 2) {
            const stepTitle = window.translationManager ? window.translationManager.translate('step_2_second_image') : 'Step 2: Upload Second Image';
            const stepDesc = window.translationManager ? window.translationManager.translate('second_description') : 'Now upload, capture, or paste your second image to compare with the first.';
            stepInfo.innerHTML = `
                <h2><i class="fas fa-arrow-right"></i> ${stepTitle}</h2>
                <p>${stepDesc}</p>
            `;
            uploadText.textContent = window.translationManager ? window.translationManager.translate('upload_second_image') : 'Upload Second Image';
            cameraText.textContent = window.translationManager ? window.translationManager.translate('take_second_photo') : 'Take Second Photo';
            pasteText.textContent = window.translationManager ? window.translationManager.translate('paste_second_image') : 'Paste Second Image';
        } else {
            const stepTitle = window.translationManager ? window.translationManager.translate('both_images_processed') : 'Both Images Processed';
            const stepDesc = window.translationManager ? window.translationManager.translate('both_processed') : 'Both images have been analyzed. View the comparison results below.';
            stepInfo.innerHTML = `
                <h2><i class="fas fa-check-circle"></i> ${stepTitle}</h2>
                <p>${stepDesc}</p>
            `;
        }
    }

    async handleFileUpload(file) {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.showToast('Please select a valid image file', 'error');
            return;
        }

        // Convert file to base64 for processing
        const base64 = await this.fileToBase64(file);
        await this.processImage(base64, file.name);
    }

    async handlePaste() {
        try {
            const permission = await navigator.permissions.query({ name: 'clipboard-read' });
            if (permission.state === 'granted' || permission.state === 'prompt') {
                const clipboardItems = await navigator.clipboard.read();
                for (const clipboardItem of clipboardItems) {
                    for (const type of clipboardItem.types) {
                        if (type.startsWith('image/')) {
                            const blob = await clipboardItem.getType(type);
                            this.handleFileUpload(blob);
                            return;
                        }
                    }
                }
            }
            this.showToast('No image found in clipboard. Copy an image and try again.', 'warning');
        } catch (err) {
            this.showToast('Clipboard access failed. Use Ctrl+V to paste images directly.', 'warning');
        }
    }

    async openCamera() {
        // Check if we're on HTTPS or localhost
        const isSecureContext = window.isSecureContext;
        const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        
        // Check if we're on mobile
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        if (isMobile && !isSecureContext && !isLocalhost) {
            this.showToast(
                'Camera access requires HTTPS on mobile devices. Please access via HTTPS or use the file upload option instead.', 
                'error'
            );
            this.showMobileHTTPSHelp();
            return;
        }
        
        try {
            // Check if getUserMedia is available
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('getUserMedia not supported');
            }
            
            // Mobile-friendly camera constraints
            const constraints = isMobile ? {
                video: {
                    facingMode: 'environment', // Use back camera on mobile
                    width: { ideal: 1280, max: 1920 },
                    height: { ideal: 720, max: 1080 }
                }
            } : {
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            
            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            
            this.currentStream = stream;
            const video = document.getElementById('camera-video');
            video.srcObject = stream;
            
            document.getElementById('camera-modal').style.display = 'block';
            this.showToast('Camera opened successfully', 'success');
        } catch (err) {
            console.error('Camera error:', err);
            
            let errorMessage = 'Could not access camera.';
            
            if (err.name === 'NotAllowedError') {
                errorMessage = 'Camera access denied. Please allow camera permission and try again.';
            } else if (err.name === 'NotFoundError') {
                errorMessage = 'No camera found on this device.';
            } else if (err.name === 'NotSupportedError') {
                if (isMobile && !isSecureContext) {
                    errorMessage = 'Camera requires HTTPS on mobile. Please use file upload instead.';
                    this.showMobileHTTPSHelp();
                } else {
                    errorMessage = 'Camera not supported by this browser.';
                }
            } else if (err.name === 'NotReadableError') {
                errorMessage = 'Camera is being used by another application.';
            } else {
                if (isMobile && !isSecureContext) {
                    errorMessage = 'Camera access requires HTTPS on mobile devices. Please use file upload instead.';
                    this.showMobileHTTPSHelp();
                }
            }
            
            this.showToast(errorMessage, 'error');
        }
    }

    closeCamera() {
        if (this.currentStream) {
            this.currentStream.getTracks().forEach(track => track.stop());
            this.currentStream = null;
        }
        document.getElementById('camera-modal').style.display = 'none';
    }

    capturePhoto() {
        const video = document.getElementById('camera-video');
        const canvas = document.getElementById('camera-canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(async (blob) => {
            await this.handleFileUpload(blob);
            this.closeCamera();
        }, 'image/jpeg', 0.9);
    }

    async processImage(imageData, fileName = 'captured_image') {
        await this.ensureSession();
        this.showLoading(true);
        
        try {
            const params = this.getDetectionParameters();
            const imageNumber = this.currentStep;
            
            const response = await fetch(`/detect-base64/${imageNumber}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    image: imageData,
                    session_id: this.sessionId,
                    ...params
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (result.success) {
                // Store result in workflow state
                this.workflowState[`image${imageNumber}`] = result;
                
                this.displayCurrentImageResult(result, imageNumber);
                this.showToast(`Image ${imageNumber} processed successfully!`, 'success');
                
                // Check if ready for comparison
                if (result.ready_for_comparison) {
                    this.currentStep = 3;
                    this.updateWorkflowUI();
                }
            } else {
                throw new Error(result.message || 'Detection failed');
            }
        } catch (error) {
            console.error('Detection error:', error);
            this.showToast(`Detection failed: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    getDetectionParameters() {
        return {
            conf_threshold: parseFloat(document.getElementById('conf-threshold').value),
            iou_threshold: parseFloat(document.getElementById('iou-threshold').value),
            max_detection: parseInt(document.getElementById('max-detection').value)
        };
    }

    displayCurrentImageResult(result, imageNumber) {
        const { report, original_image, annotated_image } = result;

        // Show individual results section
        document.getElementById('individual-results').style.display = 'block';
        document.getElementById('both-images-summary').style.display = 'none';
        document.getElementById('comparison-section').style.display = 'none';

        // Update title and images
        document.getElementById('current-image-title').textContent = `Image ${imageNumber}`;
        document.getElementById('current-original-image').src = original_image;
        document.getElementById('current-annotated-image').src = annotated_image;

        // Display summary stats
        document.getElementById('current-total-objects').textContent = report.total_objects;
        document.getElementById('current-unique-classes').textContent = report.unique_classes;

        // Display class counts
        this.displayClassCounts(report.class_counts, 'current-class-counts-list');

        // Display detailed detections
        this.displayDetections(report.detections, 'current-detections-table');

        // Update continue button
        const continueBtn = document.getElementById('continue-btn');
        const continueText = document.getElementById('continue-text');
        
        if (imageNumber === 1) {
            continueText.textContent = window.translationManager ? window.translationManager.translate('continue_to_image_2') : 'Continue to Image 2';
            continueBtn.style.display = 'inline-flex';
        } else {
            continueText.textContent = window.translationManager ? window.translationManager.translate('view_summary') : 'View Summary';
            continueBtn.style.display = 'inline-flex';
        }

        // Scroll to results
        document.getElementById('individual-results').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }

    continueToNextStep() {
        if (this.currentStep === 1) {
            this.currentStep = 2;
            this.updateWorkflowUI();
            // Hide results and reset file input
            document.getElementById('individual-results').style.display = 'none';
            document.getElementById('file-input').value = '';
        } else {
            this.showBothImagesSummary();
        }
    }

    showBothImagesSummary() {
        // Show both images summary
        document.getElementById('individual-results').style.display = 'none';
        document.getElementById('both-images-summary').style.display = 'block';

        const image1Result = this.workflowState.image1;
        const image2Result = this.workflowState.image2;

        // Display summary images
        document.getElementById('summary-image1-annotated').src = image1Result.annotated_image;
        document.getElementById('summary-image2-annotated').src = image2Result.annotated_image;

        // Display object counts
        const objectsText = window.translationManager ? window.translationManager.translate('objects_count') : 'objects';
        document.getElementById('summary-image1-objects').textContent = 
            `${image1Result.report.total_objects} ${objectsText}`;
        document.getElementById('summary-image2-objects').textContent = 
            `${image2Result.report.total_objects} ${objectsText}`;

        // Scroll to summary
        document.getElementById('both-images-summary').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }

    async showComparison() {
        await this.ensureSession();
        this.showLoading(true);
        
        try {
            const response = await fetch('/compare', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: this.sessionId
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (result.success) {
                this.workflowState.comparison = result.comparison;
                this.displayComparison(result.comparison, result.image1, result.image2);
                this.showToast('Comparison completed successfully!', 'success');
            } else {
                throw new Error(result.message || 'Comparison failed');
            }
        } catch (error) {
            console.error('Comparison error:', error);
            this.showToast(`Comparison failed: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    displayComparison(comparison, result1, result2) {
        // Show comparison section
        document.getElementById('both-images-summary').style.display = 'none';
        document.getElementById('comparison-section').style.display = 'block';

        // Display comparison images
        document.getElementById('compare-image1').src = result1.annotated_image;
        document.getElementById('compare-image2').src = result2.annotated_image;
        
        const objectsText = window.translationManager ? window.translationManager.translate('objects_count') : 'objects';
        document.getElementById('compare-objects1').textContent = `${result1.report.total_objects} ${objectsText}`;
        document.getElementById('compare-objects2').textContent = `${result2.report.total_objects} ${objectsText}`;

        // Display object change
        const change = comparison.total_objects.change;
        const changeElement = document.getElementById('object-change');
        changeElement.textContent = change >= 0 ? `+${change}` : `${change}`;

        // Display class changes
        this.displayClassChanges(comparison.class_changes);

        // Display new and removed classes
        this.displayNewClasses(comparison.new_classes);
        this.displayRemovedClasses(comparison.removed_classes);

        // Scroll to comparison
        document.getElementById('comparison-section').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }

    showParameterAdjustment() {
        document.getElementById('comparison-section').style.display = 'none';
        document.getElementById('parameter-adjustment').style.display = 'block';
        
        document.getElementById('parameter-adjustment').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }

    async adjustParameters() {
        await this.ensureSession();
        this.showLoading(true);
        
        try {
            const newParams = {
                conf_threshold: parseFloat(document.getElementById('new-conf-threshold').value),
                iou_threshold: parseFloat(document.getElementById('new-iou-threshold').value),
                max_detection: parseInt(document.getElementById('new-max-detection').value),
                session_id: this.sessionId
            };

            const response = await fetch('/adjust-parameters', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newParams)
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            
            if (result.success) {
                // Update workflow state with adjusted results
                this.workflowState.image1 = result.adjusted_results.image1;
                this.workflowState.image2 = result.adjusted_results.image2;
                this.workflowState.comparison = result.comparison;

                // Show updated comparison
                this.displayComparison(result.comparison, 
                    result.adjusted_results.image1, 
                    result.adjusted_results.image2);
                
                this.showToast('Parameters adjusted successfully!', 'success');
            } else {
                throw new Error(result.message || 'Parameter adjustment failed');
            }
        } catch (error) {
            console.error('Parameter adjustment error:', error);
            this.showToast(`Parameter adjustment failed: ${error.message}`, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    async showResultsSaving() {
        await this.ensureSession();
        document.getElementById('comparison-section').style.display = 'none';
        document.getElementById('parameter-adjustment').style.display = 'none';
        document.getElementById('results-saving').style.display = 'block';

        try {
            const response = await fetch('/save-results', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: this.sessionId
                })
            });

            if (response.ok) {
                const result = await response.json();
                if (result.success) {
                    document.getElementById('report-preview').textContent = result.report_text;
                    this.savedResults = result;
                }
            }
        } catch (error) {
            console.error('Error preparing results:', error);
        }

        document.getElementById('results-saving').scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
    }

    downloadReport() {
        if (this.savedResults) {
            const blob = new Blob([this.savedResults.report_text], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'object_detection_report.txt';
            a.click();
            URL.revokeObjectURL(url);
            this.showToast('Report downloaded successfully!', 'success');
        }
    }

    downloadImages() {
        if (this.workflowState.image1 && this.workflowState.image2) {
            // Download annotated images
            this.downloadBase64Image(this.workflowState.image1.annotated_image, 'image1_detected.jpg');
            this.downloadBase64Image(this.workflowState.image2.annotated_image, 'image2_detected.jpg');
            this.showToast('Images downloaded successfully!', 'success');
        }
    }

    downloadBase64Image(base64Data, filename) {
        const link = document.createElement('a');
        link.download = filename;
        link.href = base64Data;
        link.click();
    }

    async resetWorkflow() {
        await this.ensureSession();
        
        // Reset workflow state
        this.currentStep = 1;
        this.workflowState = {
            image1: null,
            image2: null,
            comparison: null
        };

        // Call backend reset
        try {
            await fetch('/reset-workflow', { 
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: this.sessionId
                })
            });
        } catch (error) {
            console.error('Reset error:', error);
        }

        // Hide all sections
        document.getElementById('individual-results').style.display = 'none';
        document.getElementById('both-images-summary').style.display = 'none';
        document.getElementById('comparison-section').style.display = 'none';
        document.getElementById('parameter-adjustment').style.display = 'none';
        document.getElementById('results-saving').style.display = 'none';

        // Reset file input
        document.getElementById('file-input').value = '';

        // Update UI
        this.updateWorkflowUI();

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });

        this.showToast('Workflow reset successfully!', 'success');
    }

    displayClassCounts(classCounts, containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        // Sort by count (descending)
        const sortedCounts = Object.entries(classCounts).sort((a, b) => b[1] - a[1]);

        sortedCounts.forEach(([className, count]) => {
            const item = document.createElement('div');
            item.className = 'class-count-item';
            item.innerHTML = `
                <span><strong>${className}</strong></span>
                <span class="badge">${count}</span>
            `;
            container.appendChild(item);
        });

        if (sortedCounts.length === 0) {
            container.innerHTML = '<p class="text-muted">No objects detected</p>';
        }
    }

    displayDetections(detections, containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        // Sort by confidence (descending)
        const sortedDetections = detections.sort((a, b) => b.confidence - a.confidence);

        sortedDetections.forEach((detection, index) => {
            const item = document.createElement('div');
            item.className = 'detection-item';
            item.innerHTML = `
                <div>
                    <strong>${detection.class_name}</strong> 
                    <span class="confidence">(${(detection.confidence * 100).toFixed(1)}%)</span>
                </div>
                <div class="detection-details">
                    Area: ${Math.round(detection.area)} pixels
                </div>
            `;
            container.appendChild(item);
        });

        if (sortedDetections.length === 0) {
            container.innerHTML = '<p class="text-muted">No objects detected</p>';
        }
    }

    displayClassChanges(classChanges) {
        const container = document.getElementById('class-changes-table');
        container.innerHTML = '';

        Object.entries(classChanges).forEach(([className, change]) => {
            const item = document.createElement('div');
            const changeValue = change.change;
            const changeClass = changeValue > 0 ? 'change-positive' : 
                               changeValue < 0 ? 'change-negative' : 'change-neutral';
            
            item.className = `change-item ${changeClass}`;
            item.innerHTML = `
                <span><strong>${className}</strong></span>
                <span>${change.image1} → ${change.image2} (${changeValue >= 0 ? '+' : ''}${changeValue})</span>
            `;
            container.appendChild(item);
        });
    }

    displayNewClasses(newClasses) {
        const container = document.getElementById('new-classes-list');
        container.innerHTML = '';

        if (newClasses.length > 0) {
            newClasses.forEach(className => {
                const item = document.createElement('div');
                item.className = 'class-item new-class';
                item.innerHTML = `<i class="fas fa-plus-circle"></i> ${className}`;
                container.appendChild(item);
            });
        } else {
            container.innerHTML = '<p class="text-muted">No new objects detected</p>';
        }
    }

    displayRemovedClasses(removedClasses) {
        const container = document.getElementById('removed-classes-list');
        container.innerHTML = '';

        if (removedClasses.length > 0) {
            removedClasses.forEach(className => {
                const item = document.createElement('div');
                item.className = 'class-item removed-class';
                item.innerHTML = `<i class="fas fa-minus-circle"></i> ${className}`;
                container.appendChild(item);
            });
        } else {
            container.innerHTML = '<p class="text-muted">No objects removed</p>';
        }
    }

    showLoading(show) {
        document.getElementById('loading-overlay').style.display = show ? 'flex' : 'none';
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;

        container.appendChild(toast);

        // Auto-remove after 4 seconds
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 4000);
    }

    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    showMobileHTTPSHelp() {
        // Create and show a modal with HTTPS setup instructions for mobile
        const modal = document.createElement('div');
        modal.id = 'https-help-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 10000;
            padding: 20px;
            box-sizing: border-box;
        `;
        
        const content = document.createElement('div');
        content.style.cssText = `
            background: white;
            border-radius: 10px;
            padding: 25px;
            max-width: 500px;
            width: 100%;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
        `;
        
        content.innerHTML = `
            <div style="text-align: right; margin-bottom: 15px;">
                <button id="https-help-close" style="background: none; border: none; font-size: 24px; cursor: pointer; padding: 0; color: #666;">&times;</button>
            </div>
            <div style="text-align: center; margin-bottom: 20px;">
                <h3 style="color: #e74c3c; margin: 0;">📱 Mobile Camera Access Issue</h3>
            </div>
            <div style="text-align: left; line-height: 1.6;">
                <p><strong>Why this happens:</strong></p>
                <p>Mobile browsers require HTTPS (secure connection) to access the camera for security reasons. Your app is currently running over HTTP.</p>
                
                <p><strong>Solutions:</strong></p>
                <ol style="margin-left: 20px;">
                    <li><strong>Use File Upload Instead</strong> (Easiest)<br>
                        <span style="color: #666;">Tap the "Upload Image" button and select photos from your gallery</span></li>
                    
                    <li><strong>Enable HTTPS</strong> (Recommended)<br>
                        <span style="color: #666;">Ask the person running the server to enable HTTPS</span></li>
                    
                    <li><strong>Access via Computer</strong><br>
                        <span style="color: #666;">Use the camera feature on a desktop/laptop browser</span></li>
                </ol>
                
                <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
                    <strong>💡 Tip:</strong> The file upload option works great on mobile! You can take a photo with your phone's camera app and then upload it using the "Upload Image" button.
                </div>
            </div>
            <div style="text-align: center; margin-top: 20px;">
                <button id="https-help-ok" style="background: #007bff; color: white; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-size: 16px;">Got it!</button>
            </div>
        `;
        
        modal.appendChild(content);
        document.body.appendChild(modal);
        
        // Close button handlers
        const closeModal = () => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        };
        
        document.getElementById('https-help-close').onclick = closeModal;
        document.getElementById('https-help-ok').onclick = closeModal;
        modal.onclick = (e) => {
            if (e.target === modal) closeModal();
        };
    }

    // Video Processing Methods
    generateClientId() {
        return 'client_' + Math.random().toString(36).substr(2, 9);
    }

    selectMode(mode) {
        this.currentMode = mode;
        
        // Update mode card active states
        document.querySelectorAll('.mode-card').forEach(card => {
            card.classList.remove('active');
        });
        document.getElementById(`${mode}-mode`).classList.add('active');
        
        // Show appropriate workflow
        if (mode === 'comparison') {
            document.getElementById('comparison-workflow').style.display = 'block';
            document.getElementById('video-workflow').style.display = 'none';
            document.querySelector('.workflow-selection').style.display = 'none';
            this.updateWorkflowUI();
        } else if (mode === 'video') {
            document.getElementById('comparison-workflow').style.display = 'none';
            document.getElementById('video-workflow').style.display = 'block';
            document.querySelector('.workflow-selection').style.display = 'none';
            this.initVideoCanvas();
        }
    }

    backToModeSelection() {
        // Stop video if running
        if (this.isVideoProcessing) {
            this.stopVideoDetection();
        }
        
        // Show mode selection
        document.querySelector('.workflow-selection').style.display = 'block';
        document.getElementById('comparison-workflow').style.display = 'none';
        document.getElementById('video-workflow').style.display = 'none';
        
        // Reset mode
        this.currentMode = 'comparison';
        document.querySelectorAll('.mode-card').forEach(card => {
            card.classList.remove('active');
        });
        document.getElementById('comparison-mode').classList.add('active');
    }

    initVideoCanvas() {
        this.videoCanvas = document.getElementById('video-canvas');
        this.videoContext = this.videoCanvas.getContext('2d');
        
        // Set canvas size
        this.videoCanvas.width = 640;
        this.videoCanvas.height = 480;
        
        // Update video parameter values
        document.getElementById('video-conf-value').textContent = 
            document.getElementById('video-conf-threshold').value;
        document.getElementById('video-iou-value').textContent = 
            document.getElementById('video-iou-threshold').value;
    }

    async connectWebSocket() {
        return new Promise((resolve, reject) => {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsUrl = `${protocol}//${window.location.host}/ws/video/${this.clientId}`;
            
            this.websocket = new WebSocket(wsUrl);
            
            this.websocket.onopen = () => {
                console.log('WebSocket connected');
                resolve();
            };
            
            this.websocket.onmessage = (event) => {
                const data = JSON.parse(event.data);
                this.handleDetectionResult(data);
            };
            
            this.websocket.onclose = () => {
                console.log('WebSocket disconnected');
                this.websocket = null;
            };
            
            this.websocket.onerror = (error) => {
                console.error('WebSocket error:', error);
                reject(error);
            };
        });
    }

    async startVideoDetection() {
        try {
            this.showLoading(true, 'Initializing camera...');
            
            // Get video stream
            const constraints = {
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'environment' // Use back camera on mobile
                }
            };
            
            this.videoStream = await navigator.mediaDevices.getUserMedia(constraints);
            const videoElement = document.getElementById('video-stream');
            videoElement.srcObject = this.videoStream;
            videoElement.style.display = 'block';
            
            // Hide placeholder
            document.getElementById('video-placeholder').style.display = 'none';
            
            // Connect WebSocket
            await this.connectWebSocket();
            
            // Start processing
            this.isVideoProcessing = true;
            this.startFrameProcessing();
            
            // Update UI
            document.getElementById('start-video-btn').style.display = 'none';
            document.getElementById('stop-video-btn').style.display = 'inline-flex';
            document.getElementById('capture-screenshot-btn').style.display = 'inline-flex';
            
            // Show tracking controls
            document.getElementById('tracking-controls').style.display = 'block';
            
            this.showToast('Real-time detection started!', 'success');
            
        } catch (error) {
            console.error('Error starting video detection:', error);
            this.showToast('Failed to start camera: ' + error.message, 'error');
        } finally {
            this.showLoading(false);
        }
    }

    stopVideoDetection() {
        this.isVideoProcessing = false;
        this.isProcessingFrame = false;
        this.lastDetectionResult = null;
        this.lastFrameSent = 0;
        
        // Stop tracking if active
        if (this.isTracking) {
            this.stopTracking();
        }
        
        // Stop video stream
        if (this.videoStream) {
            this.videoStream.getTracks().forEach(track => track.stop());
            this.videoStream = null;
        }
        
        // Close WebSocket
        if (this.websocket) {
            this.websocket.close();
            this.websocket = null;
        }
        
        // Clear canvas
        if (this.videoContext) {
            this.videoContext.clearRect(0, 0, this.videoCanvas.width, this.videoCanvas.height);
        }
        
        // Update UI
        document.getElementById('video-stream').style.display = 'none';
        document.getElementById('video-placeholder').style.display = 'block';
        document.getElementById('start-video-btn').style.display = 'inline-flex';
        document.getElementById('stop-video-btn').style.display = 'none';
        document.getElementById('capture-screenshot-btn').style.display = 'none';
        
        // Hide tracking controls
        document.getElementById('tracking-controls').style.display = 'none';
        
        // Reset stats
        document.getElementById('video-objects-count').textContent = '0';
        document.getElementById('video-fps').textContent = '0';
        document.getElementById('video-unique-classes').textContent = '0';
        
        // Clear results
        document.getElementById('live-objects-list').innerHTML = '<p class="text-muted">No objects detected yet</p>';
        document.getElementById('live-class-counts').innerHTML = '<p class="text-muted">Start detection to see counts</p>';
        
        // Reset to normal results view
        document.getElementById('normal-results').style.display = 'block';
        document.getElementById('tracking-results').style.display = 'none';
        document.getElementById('results-title').textContent = window.translationManager ? window.translationManager.translate('live_detection_results') : 'Live Detection Results';
        
        this.showToast('Real-time detection stopped', 'info');
    }

    startFrameProcessing() {
        if (!this.isVideoProcessing) return;
        
        const videoElement = document.getElementById('video-stream');
        const currentTime = performance.now();
        
        if (videoElement.readyState === videoElement.HAVE_ENOUGH_DATA) {
            // Always draw current video frame
            this.videoContext.drawImage(videoElement, 0, 0, this.videoCanvas.width, this.videoCanvas.height);
            
            // Draw last detection overlay if available (for smooth visual continuity)
            if (this.lastDetectionResult && this.lastDetectionResult.detections) {
                this.drawDetectionOverlay(this.lastDetectionResult.detections);
            }
            
            // Throttle frame processing to ~5 FPS for detection (200ms interval)
            const shouldProcessFrame = currentTime - this.lastFrameSent > 200;
            
            // Only send frames for processing if conditions are met
            if (this.websocket && 
                this.websocket.readyState === WebSocket.OPEN && 
                !this.isProcessingFrame && 
                shouldProcessFrame) {
                
                this.isProcessingFrame = true;
                this.lastFrameSent = currentTime;
                
                // Get frame data with lower quality for faster processing
                const frameData = this.videoCanvas.toDataURL('image/jpeg', 0.6);
                
                const params = this.getVideoDetectionParameters();
                this.websocket.send(JSON.stringify({
                    action: 'process_frame',
                    frame: frameData,
                    ...params
                }));
            }
            
            // Update FPS counter for display refresh rate
            this.updateFPS();
        }
        
        // Use requestAnimationFrame for smooth ~30 FPS display
        requestAnimationFrame(() => {
            this.startFrameProcessing();
        });
    }

    getVideoDetectionParameters() {
        return {
            conf_threshold: parseFloat(document.getElementById('video-conf-threshold').value),
            iou_threshold: parseFloat(document.getElementById('video-iou-threshold').value),
            max_detection: parseInt(document.getElementById('video-max-detection').value)
        };
    }

    handleDetectionResult(result) {
        // Reset processing flag to allow next frame
        this.isProcessingFrame = false;
        
        if (result.success) {
            // Store latest detection result for overlay (will be drawn in main loop)
            this.lastDetectionResult = result;
            
            // Update stats
            document.getElementById('video-objects-count').textContent = result.total_objects;
            document.getElementById('video-unique-classes').textContent = Object.keys(result.class_counts).length;
            
            // Handle tracking if active
            if (this.isTracking && this.baselineObjects) {
                this.processTrackingData(result.detections, result.class_counts);
            } else {
                // Update normal live results
                this.updateLiveResults(result.detections, result.class_counts);
            }
        } else {
            console.error('Detection error:', result.error);
        }
    }

    drawDetectionOverlay(detections) {
        if (!detections || detections.length === 0) return;
        
        const videoElement = document.getElementById('video-stream');
        if (!videoElement || videoElement.readyState !== videoElement.HAVE_ENOUGH_DATA) return;
        
        // Draw detection boxes and labels (video frame is already drawn)
        this.videoContext.strokeStyle = '#00FF00';
        this.videoContext.fillStyle = '#00FF00';
        this.videoContext.lineWidth = 3;
        this.videoContext.font = 'bold 14px Arial';
        
        // Calculate scale factors for coordinate conversion
        const scaleX = this.videoCanvas.width / videoElement.videoWidth || 1;
        const scaleY = this.videoCanvas.height / videoElement.videoHeight || 1;
        
        detections.forEach(detection => {
            const [x1, y1, x2, y2] = detection.bbox;
            
            // Scale coordinates to canvas size
            const scaledX1 = x1 * scaleX;
            const scaledY1 = y1 * scaleY;
            const scaledX2 = x2 * scaleX;
            const scaledY2 = y2 * scaleY;
            
            const width = scaledX2 - scaledX1;
            const height = scaledY2 - scaledY1;
            
            // Draw bounding box with rounded corners effect
            this.videoContext.strokeRect(scaledX1, scaledY1, width, height);
            
            // Draw label background
            const label = `${detection.class_name} ${(detection.confidence * 100).toFixed(0)}%`;
            const textMetrics = this.videoContext.measureText(label);
            const textWidth = textMetrics.width;
            const textHeight = 18;
            
            // Background for label
            this.videoContext.fillStyle = 'rgba(0, 255, 0, 0.9)';
            this.videoContext.fillRect(scaledX1, scaledY1 - textHeight - 2, textWidth + 8, textHeight + 2);
            
            // Draw label text
            this.videoContext.fillStyle = '#000000';
            this.videoContext.fillText(label, scaledX1 + 4, scaledY1 - 4);
        });
    }

    updateLiveResults(detections, classCounts) {
        // Update objects list
        const objectsList = document.getElementById('live-objects-list');
        if (detections.length > 0) {
            const sortedDetections = detections.sort((a, b) => b.confidence - a.confidence);
            objectsList.innerHTML = sortedDetections.slice(0, 10).map(det => `
                <div class="detection-item">
                    <strong>${det.class_name}</strong>
                    <span class="confidence">${(det.confidence * 100).toFixed(1)}%</span>
                </div>
            `).join('');
        } else {
            objectsList.innerHTML = '<p class="text-muted">No objects detected</p>';
        }
        
        // Update class counts
        const countsContainer = document.getElementById('live-class-counts');
        if (Object.keys(classCounts).length > 0) {
            const sortedCounts = Object.entries(classCounts).sort((a, b) => b[1] - a[1]);
            countsContainer.innerHTML = sortedCounts.map(([className, count]) => `
                <div class="class-count-item">
                    <span><strong>${className}</strong></span>
                    <span class="badge">${count}</span>
                </div>
            `).join('');
        } else {
            countsContainer.innerHTML = '<p class="text-muted">No objects detected</p>';
        }
    }

    updateFPS() {
        const now = performance.now();
        this.fpsCounter.frames++;
        
        if (now - this.fpsCounter.lastTime >= 1000) {
            this.fpsCounter.fps = Math.round((this.fpsCounter.frames * 1000) / (now - this.fpsCounter.lastTime));
            document.getElementById('video-fps').textContent = this.fpsCounter.fps;
            
            this.fpsCounter.frames = 0;
            this.fpsCounter.lastTime = now;
        }
    }

    captureVideoScreenshot() {
        if (!this.videoCanvas) return;
        
        // Create download link
        const link = document.createElement('a');
        link.download = `detection_screenshot_${new Date().getTime()}.png`;
        link.href = this.videoCanvas.toDataURL('image/png');
        link.click();
        
        this.showToast('Screenshot captured!', 'success');
    }

    showLoading(show, text = 'Processing image...') {
        document.getElementById('loading-overlay').style.display = show ? 'flex' : 'none';
        if (text) {
            document.getElementById('loading-text').textContent = text;
        }
    }

    // Inventory Tracking Methods
    startTracking() {
        if (!this.lastDetectionResult) {
            this.showToast('Please wait for objects to be detected first', 'warning');
            return;
        }

        // Capture baseline state
        this.baselineObjects = this.deepCopyDetections(this.lastDetectionResult.detections);
        this.isTracking = true;
        this.trackingStartTime = new Date();
        this.trackingHistory = [];
        this.lastTrackedState = null;

        // Update UI
        document.getElementById('start-tracking-btn').style.display = 'none';
        document.getElementById('stop-tracking-btn').style.display = 'inline-flex';
        document.getElementById('tracking-status').style.display = 'block';
        
        // Switch to tracking results view
        document.getElementById('normal-results').style.display = 'none';
        document.getElementById('tracking-results').style.display = 'block';
        document.getElementById('results-title').textContent = window.translationManager ? window.translationManager.translate('tracking_results') : 'Inventory Tracking Results';

        // Display baseline
        this.displayBaseline();

        // Start tracking timer
        this.startTrackingTimer();

        this.showToast('Inventory tracking started! Monitoring changes...', 'success');
        this.logTrackingEvent('TRACKING_STARTED', `Baseline established with ${this.baselineObjects.length} objects`);
    }

    stopTracking() {
        if (!this.isTracking) return;

        this.isTracking = false;
        
        // Stop timer
        if (this.trackingTimer) {
            clearInterval(this.trackingTimer);
            this.trackingTimer = null;
        }

        // Update UI
        document.getElementById('start-tracking-btn').style.display = 'inline-flex';
        document.getElementById('stop-tracking-btn').style.display = 'none';
        document.getElementById('view-tracking-report-btn').style.display = 'inline-flex';
        document.getElementById('tracking-status').style.display = 'none';

        // Switch back to normal results
        document.getElementById('normal-results').style.display = 'block';
        document.getElementById('tracking-results').style.display = 'none';
        document.getElementById('results-title').textContent = window.translationManager ? window.translationManager.translate('live_detection_results') : 'Live Detection Results';

        const duration = this.getTrackingDuration();
        this.showToast(`Tracking stopped after ${duration}. Click "View Report" for details.`, 'info');
        this.logTrackingEvent('TRACKING_STOPPED', `Session ended after ${duration}`);
    }

    processTrackingData(currentDetections, currentClassCounts) {
        // Compare current state with baseline
        const comparison = this.compareObjectStates(this.baselineObjects, currentDetections);
        
        // Check if state has changed
        const stateKey = this.generateStateKey(currentDetections);
        if (this.lastTrackedState !== stateKey) {
            this.lastTrackedState = stateKey;
            
            // Log changes
            if (comparison.missing.length > 0) {
                comparison.missing.forEach(item => {
                    this.logTrackingEvent('ITEM_REMOVED', `${item.class_name} removed (confidence: ${(item.confidence * 100).toFixed(1)}%)`);
                });
            }
            
            if (comparison.added.length > 0) {
                comparison.added.forEach(item => {
                    this.logTrackingEvent('ITEM_ADDED', `${item.class_name} added (confidence: ${(item.confidence * 100).toFixed(1)}%)`);
                });
            }
        }

        // Update tracking display
        this.updateTrackingDisplay(currentDetections, comparison);
    }

    compareObjectStates(baseline, current) {
        const baselineItems = this.groupObjectsByClass(baseline);
        const currentItems = this.groupObjectsByClass(current);
        
        const missing = [];
        const added = [];

        // Find missing items
        for (const [className, baselineCount] of Object.entries(baselineItems)) {
            const currentCount = currentItems[className] || 0;
            const diff = baselineCount - currentCount;
            
            if (diff > 0) {
                // Items missing
                const baselineObjects = baseline.filter(obj => obj.class_name === className);
                for (let i = 0; i < diff && i < baselineObjects.length; i++) {
                    missing.push(baselineObjects[i]);
                }
            }
        }

        // Find added items
        for (const [className, currentCount] of Object.entries(currentItems)) {
            const baselineCount = baselineItems[className] || 0;
            const diff = currentCount - baselineCount;
            
            if (diff > 0) {
                // Items added
                const currentObjects = current.filter(obj => obj.class_name === className);
                for (let i = 0; i < diff && i < currentObjects.length; i++) {
                    added.push(currentObjects[i]);
                }
            }
        }

        return { missing, added };
    }

    updateTrackingDisplay(currentDetections, comparison) {
        // Update current objects list
        const trackingObjectsList = document.getElementById('tracking-objects-list');
        if (currentDetections.length > 0) {
            const sortedDetections = currentDetections.sort((a, b) => b.confidence - a.confidence);
            trackingObjectsList.innerHTML = sortedDetections.map(det => `
                <div class="detection-item">
                    <strong>${det.class_name}</strong>
                    <span class="confidence">${(det.confidence * 100).toFixed(1)}%</span>
                </div>
            `).join('');
        } else {
            trackingObjectsList.innerHTML = '<p class="text-muted">No objects detected</p>';
        }

        // Update missing items
        const missingItemsList = document.getElementById('missing-items-list');
        if (comparison.missing.length > 0) {
            missingItemsList.innerHTML = comparison.missing.map(item => `
                <div class="change-item missing">
                    <i class="fas fa-minus-circle"></i>
                    <span><strong>${item.class_name}</strong> (${(item.confidence * 100).toFixed(1)}%)</span>
                </div>
            `).join('');
        } else {
            missingItemsList.innerHTML = '<p class="text-muted">No missing items</p>';
        }

        // Update new items
        const newItemsList = document.getElementById('new-items-list');
        if (comparison.added.length > 0) {
            newItemsList.innerHTML = comparison.added.map(item => `
                <div class="change-item added">
                    <i class="fas fa-plus-circle"></i>
                    <span><strong>${item.class_name}</strong> (${(item.confidence * 100).toFixed(1)}%)</span>
                </div>
            `).join('');
        } else {
            newItemsList.innerHTML = '<p class="text-muted">No new items</p>';
        }

        // Update tracking status
        const totalChanges = comparison.missing.length + comparison.added.length;
        const changesText = window.translationManager ? window.translationManager.translate('changes_detected_count') : 'changes detected';
        document.getElementById('tracking-changes').textContent = `${totalChanges} ${changesText}`;
    }

    displayBaseline() {
        const baselineList = document.getElementById('baseline-objects-list');
        if (this.baselineObjects && this.baselineObjects.length > 0) {
            const sortedBaseline = this.baselineObjects.sort((a, b) => b.confidence - a.confidence);
            baselineList.innerHTML = sortedBaseline.map(obj => `
                <div class="detection-item baseline">
                    <strong>${obj.class_name}</strong>
                    <span class="confidence">${(obj.confidence * 100).toFixed(1)}%</span>
                </div>
            `).join('');
        } else {
            baselineList.innerHTML = '<p class="text-muted">No baseline objects</p>';
        }
    }

    startTrackingTimer() {
        this.trackingTimer = setInterval(() => {
            const duration = this.getTrackingDuration();
            document.getElementById('tracking-duration').textContent = duration;
        }, 1000);
    }

    getTrackingDuration() {
        if (!this.trackingStartTime) return '00:00';
        
        const now = new Date();
        const diff = Math.floor((now - this.trackingStartTime) / 1000);
        const minutes = Math.floor(diff / 60);
        const seconds = diff % 60;
        
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    logTrackingEvent(type, description) {
        const event = {
            timestamp: new Date(),
            type: type,
            description: description,
            duration: this.getTrackingDuration()
        };
        this.trackingHistory.push(event);
    }

    showTrackingReport() {
        // Generate report data
        const totalChanges = this.trackingHistory.filter(event => 
            event.type === 'ITEM_ADDED' || event.type === 'ITEM_REMOVED'
        ).length;
        
        const removedCount = this.trackingHistory.filter(event => event.type === 'ITEM_REMOVED').length;
        const addedCount = this.trackingHistory.filter(event => event.type === 'ITEM_ADDED').length;

        // Update report modal
        document.getElementById('report-duration').textContent = this.getTrackingDuration();
        document.getElementById('report-total-changes').textContent = totalChanges;
        document.getElementById('report-removed-count').textContent = removedCount;
        document.getElementById('report-added-count').textContent = addedCount;

        // Generate timeline
        const timeline = document.getElementById('report-timeline');
        if (this.trackingHistory.length > 0) {
            timeline.innerHTML = this.trackingHistory.map(event => `
                <div class="timeline-item ${event.type.toLowerCase()}">
                    <div class="timeline-time">${event.duration}</div>
                    <div class="timeline-content">
                        <strong>${event.type.replace('_', ' ')}</strong>: ${event.description}
                    </div>
                </div>
            `).join('');
        } else {
            timeline.innerHTML = '<p class="text-muted">No changes recorded</p>';
        }

        // Show modal
        document.getElementById('tracking-report-modal').style.display = 'flex';
    }

    closeTrackingReport() {
        document.getElementById('tracking-report-modal').style.display = 'none';
    }

    downloadTrackingReport() {
        const reportText = this.generateReportText();
        const blob = new Blob([reportText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `inventory_tracking_report_${new Date().getTime()}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showToast('Tracking report downloaded!', 'success');
    }

    generateReportText() {
        const duration = this.getTrackingDuration();
        const totalChanges = this.trackingHistory.filter(event => 
            event.type === 'ITEM_ADDED' || event.type === 'ITEM_REMOVED'
        ).length;
        
        let report = 'INVENTORY TRACKING REPORT\n';
        report += '='.repeat(50) + '\n\n';
        report += `Duration: ${duration}\n`;
        report += `Total Changes: ${totalChanges}\n`;
        report += `Start Time: ${this.trackingStartTime.toLocaleString()}\n`;
        report += `End Time: ${new Date().toLocaleString()}\n\n`;
        
        report += 'BASELINE OBJECTS:\n';
        report += '-'.repeat(20) + '\n';
        if (this.baselineObjects) {
            const baselineCounts = this.groupObjectsByClass(this.baselineObjects);
            for (const [className, count] of Object.entries(baselineCounts)) {
                report += `${className}: ${count}\n`;
            }
        }
        report += '\n';
        
        report += 'CHANGE TIMELINE:\n';
        report += '-'.repeat(20) + '\n';
        this.trackingHistory.forEach(event => {
            report += `[${event.duration}] ${event.type}: ${event.description}\n`;
        });
        
        return report;
    }

    // Utility methods
    deepCopyDetections(detections) {
        return detections.map(det => ({ ...det }));
    }

    groupObjectsByClass(detections) {
        const groups = {};
        detections.forEach(det => {
            groups[det.class_name] = (groups[det.class_name] || 0) + 1;
        });
        return groups;
    }

    generateStateKey(detections) {
        const counts = this.groupObjectsByClass(detections);
        return JSON.stringify(counts);
    }
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
    try {
        window.app = new ObjectDetectionApp();
        // App initialization (including session setup) happens in constructor -> init()
        console.log('Object Detection App initialized successfully');
    } catch (error) {
        console.error('Failed to initialize app:', error);
        // Show error message to user
        const container = document.getElementById('app');
        if (container) {
            container.innerHTML = `
                <div style="text-align: center; padding: 50px; color: #e74c3c;">
                    <h2>❌ Initialization Failed</h2>
                    <p>Failed to start the application. Please refresh the page.</p>
                    <button onclick="window.location.reload()" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        🔄 Refresh Page
                    </button>
                    <details style="margin-top: 20px; text-align: left;">
                        <summary>Error Details</summary>
                        <pre style="background: #f8f9fa; padding: 10px; border-radius: 5px; overflow: auto;">${error.message}</pre>
                    </details>
                </div>
            `;
        }
    }
});