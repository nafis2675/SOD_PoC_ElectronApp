/**
 * Internationalization (i18n) System for Object Detection App
 * Supports English (en) and Japanese (jp) languages
 */

class TranslationManager {
    constructor() {
        this.currentLanguage = localStorage.getItem('app_language') || 'en';
        this.translations = {
            en: {
                // Common UI elements
                'app_title': 'Object Detection PoC',
                'app_subtitle': 'Advanced YOLO-based Object Detection and Tracking System',
                'back_to_home': 'Back to Home',
                'language_toggle': '日本語',
                'choose_mode': 'Choose your detection mode to begin',
                
                // Navigation and Headers
                'object_detection_app': 'Object Detection App',
                'upload_images_subtitle': 'Upload, capture, or paste images to detect objects using YOLO AI',
                'access_other_devices': 'Access from Other Devices',
                'live_tracking_monitor': 'Live Tracking Monitor',
                
                // Detection Modes
                'choose_detection_mode': 'Choose Detection Mode',
                'image_comparison': 'Image Comparison',
                'image_comparison_desc': 'Compare two images to detect changes in objects. Perfect for before/after analysis and object change detection.',
                'real_time_video': 'Real-time Video Detection',
                'real_time_video_desc': 'Live object detection using your camera with real-time processing and instant feedback.',
                'live_tracking': 'Live Object Tracking',
                'live_tracking_desc': 'Monitor object changes in real-time with baseline comparison and change alerts.',
                'tracking_dashboard': 'Object Tracking Dashboard',
                'tracking_dashboard_desc': 'Comprehensive tracking interface with detailed analytics and reporting.',
                
                // Mode Features
                'upload_capture_images': 'Upload or capture two images',
                'detailed_analysis': 'Detailed object detection analysis',
                'side_by_side_comparison': 'Side-by-side comparison reports',
                'adjustable_parameters': 'Adjustable detection parameters',
                'live_camera_processing': 'Live camera feed processing',
                'real_time_tracking': 'Real-time object tracking',
                'instant_feedback': 'Instant detection feedback',
                'fps_performance': 'High FPS performance',
                'baseline_monitoring': 'Baseline object monitoring',
                'change_alerts': 'Real-time change alerts',
                'inventory_tracking': 'Inventory tracking capabilities',
                'activity_logging': 'Detailed activity logging',
                'comprehensive_analytics': 'Comprehensive tracking analytics',
                'export_reports': 'Export reports and data',
                'multi_session_support': 'Multi-session support',
                'advanced_filtering': 'Advanced filtering options',
                
                // Action Buttons
                'start_image_comparison': 'Start Image Comparison',
                'start_video_detection': 'Start Video Detection',
                'start_live_tracking': 'Start Live Tracking',
                'start_tracking_dashboard': 'Start Tracking Dashboard',
                'select': 'Select',
                
                // Workflow Steps
                'step_1_first_image': 'Step 1: Upload First Image',
                'step_2_second_image': 'Step 2: Upload Second Image',
                'step_3_compare': 'Step 3: Compare Results',
                'first_image': 'First Image',
                'second_image': 'Second Image',
                'compare_results': 'Compare Results',
                'start_description': 'Start by uploading, capturing, or pasting your first image for object detection.',
                'second_description': 'Now upload, capture, or paste your second image to compare with the first.',
                'both_processed': 'Both images have been analyzed. View the comparison results below.',
                
                // Input Methods
                'upload_first_image': 'Upload First Image',
                'upload_second_image': 'Upload Second Image',
                'take_first_photo': 'Take First Photo',
                'take_second_photo': 'Take Second Photo',
                'paste_first_image': 'Paste First Image',
                'paste_second_image': 'Paste Second Image',
                
                // Live Tracking
                'live_video_feed': 'Live Video Feed',
                'start_camera': 'Start Camera',
                'stop_camera': 'Stop Camera',
                'set_baseline': 'Set Baseline',
                'start_tracking': 'Start Tracking',
                'stop_tracking': 'Stop Tracking',
                'tracking_status': 'Tracking Status',
                'detection_settings': 'Detection Settings',
                'confidence_threshold': 'Confidence Threshold',
                'iou_threshold': 'IoU Threshold',
                'max_objects': 'Max Objects',
                
                // Status and Counts
                'status_idle': 'STATUS: IDLE',
                'status_tracking': 'STATUS: TRACKING',
                'baseline_objects': 'Baseline Objects',
                'current_objects': 'Current Objects',
                'missing': 'Missing',
                'new_objects': 'New Objects',
                'present': 'Present',
                'object_status': 'Object Status',
                'activity_log': 'Activity Log',
                'no_activity': 'No activity yet',
                'download_log': 'Download Activity Log',
                'changes_detected': 'Changes Detected',
                
                // Video Placeholders
                'click_start_camera': 'Click "Start Camera" to begin live tracking',
                'objects_detected': 'objects',
                'fps': 'FPS',
                'unique_classes': 'unique classes',
                
                // Common Actions
                'download': 'Download',
                'save': 'Save',
                'reset': 'Reset',
                'continue': 'Continue',
                'cancel': 'Cancel',
                'close': 'Close',
                'ok': 'OK',
                'yes': 'Yes',
                'no': 'No',
                
                // Messages
                'processing': 'Processing...',
                'loading': 'Loading...',
                'error': 'Error',
                'success': 'Success',
                'warning': 'Warning',
                'info': 'Information',
                
                // System Features
                'system_features': 'System Features',
                'advanced_ai_detection': 'Advanced AI Detection',
                'advanced_ai_desc': 'Powered by YOLO v12 with 80+ COCO object classes for comprehensive detection accuracy.',
                'realtime_performance': 'Real-time Performance',
                'realtime_performance_desc': 'Optimized for speed with real-time processing capabilities and customizable parameters.',
                'multidevice_access': 'Multi-device Access',
                'multidevice_access_desc': 'Works on desktop, tablet, and mobile devices with responsive design and network access.',
                'network_access_available': 'Network Access Available',
                'network_access_desc': 'Access this application from other devices on your network',
                'view_network_guide': 'View Network Setup Guide',
                'live_tracking_monitor': 'Live Tracking Monitor',
                
                // Additional UI Elements
                'step_1_upload_first': 'Step 1: Upload First Image',
                'step_1_description': 'Start by uploading, capturing, or pasting your first image for object detection.',
                'camera_capture': 'Camera Capture',
                'capture': 'Capture',
                'detection_parameters': 'Detection Parameters',
                'confidence_threshold_label': 'Confidence Threshold:',
                'iou_threshold_label': 'IoU Threshold:',
                'max_detections_label': 'Max Detections:',
                'detection_results': 'Detection Results',
                'original_image': 'Original Image',
                'detected_objects': 'Detected Objects',
                'total_objects': 'Total Objects',
                'unique_classes_label': 'Unique Classes',
                'object_counts_by_class': 'Object Counts by Class',
                'detailed_detections': 'Detailed Detections',
                'continue_to_image_2': 'Continue to Image 2',
                'both_images_processed': 'Both Images Processed',
                'image_1': 'Image 1',
                'image_2': 'Image 2',
                'vs': 'VS',
                'objects_count': 'objects',
                'view_detailed_comparison': 'View Detailed Comparison',
                'parameter_adjustment_optional': 'Parameter Adjustment (Optional)',
                'parameter_adjustment_description': 'Adjust detection parameters to find even more objects. Lower values detect more objects but may include false positives.',
                'new_confidence_threshold': 'New Confidence Threshold:',
                'new_iou_threshold': 'New IoU Threshold:',
                'new_max_detections': 'New Max Detections:',
                'reanalyze_with_new_parameters': 'Re-analyze with New Parameters',
                'skip_adjustment': 'Skip Adjustment',
                'save_results': 'Save Results',
                'download_results_description': 'Download your detection results and comparison report.',
                'report_preview': 'Report Preview:',
                'download_report': 'Download Report',
                'download_images': 'Download Images',
                'start_over': 'Start Over',
                'image_comparison_title': 'Image Comparison',
                'change_in_objects': 'Change in Objects',
                'class_changes': 'Class Changes',
                'new_objects_title': 'New Objects',
                'removed_objects': 'Removed Objects',
                'adjust_parameters': 'Adjust Parameters',
                'start_new_comparison': 'Start New Comparison',
                'real_time_object_detection': 'Real-time Object Detection',
                'real_time_description': 'Live object detection with your camera. Objects are detected and highlighted in real-time.',
                'start_camera': 'Start Camera',
                'stop_camera': 'Stop Camera',
                'capture_screenshot': 'Capture Screenshot',
                'inventory_tracking': 'Inventory Tracking',
                'monitor_changes_description': 'Monitor changes in detected objects over time',
                'view_report': 'View Report',
                'changes_detected_count': 'changes detected',
                'detection_settings': 'Detection Settings',
                'confidence_short': 'Confidence:',
                'iou_short': 'IoU:',
                'max_objects_label': 'Max Objects:',
                'click_start_camera_description': 'Click "Start Camera" to begin real-time detection',
                'objects_detected_label': 'Objects Detected',
                'fps_label': 'FPS',
                'unique_classes_stats': 'Unique Classes',
                'live_detection_results': 'Live Detection Results',
                'currently_detected': 'Currently Detected:',
                'object_counts': 'Object Counts:',
                'no_objects_detected_yet': 'No objects detected yet',
                'start_detection_to_see_counts': 'Start detection to see counts',
                'baseline_objects': 'Baseline (Start):',
                'currently_detected_tracking': 'Currently Detected:',
                'no_baseline_set': 'No baseline set',
                'missing_items': 'Missing Items:',
                'new_items': 'New Items:',
                'no_missing_items': 'No missing items',
                'no_new_items': 'No new items',
                'inventory_tracking_report': 'Inventory Tracking Report',
                'duration': 'Duration:',
                'total_changes': 'Total Changes:',
                'items_removed': 'Items Removed:',
                'items_added': 'Items Added:',
                'change_timeline': 'Change Timeline:',
                'no_changes_recorded': 'No changes recorded',
                'download_tracking_report': 'Download Report',
                'back_to_mode_selection': 'Back to Mode Selection',
                'processing_image': 'Processing image...',
                'view_summary': 'View Summary',
                'tracking_results': 'Inventory Tracking Results',
                'step_2_second_image': 'Step 2: Upload Second Image',
                'both_processed': 'Both images have been analyzed. View the comparison results below.'
            },
            
            jp: {
                // Common UI elements
                'app_title': '物体検出 PoC',
                'app_subtitle': 'YOLO ベースの高度な物体検出・追跡システム',
                'back_to_home': 'ホームに戻る',
                'language_toggle': 'English',
                'choose_mode': '検出モードを選択してください',
                
                // Navigation and Headers
                'object_detection_app': '物体検出アプリ',
                'upload_images_subtitle': 'YOLO AIを使用して物体を検出するため、画像をアップロード、撮影、または貼り付けしてください',
                'access_other_devices': '他のデバイスからアクセス',
                'live_tracking_monitor': 'ライブ追跡モニター',
                
                // Detection Modes
                'choose_detection_mode': '検出モードを選択',
                'image_comparison': '画像比較',
                'image_comparison_desc': '2つの画像を比較して物体の変化を検出します。前後の分析や物体変化検出に最適です。',
                'real_time_video': 'リアルタイム動画検出',
                'real_time_video_desc': 'カメラを使用したリアルタイム処理と即座のフィードバックによるライブ物体検出。',
                'live_tracking': 'ライブ物体追跡',
                'live_tracking_desc': 'ベースライン比較と変更アラートによるリアルタイムでの物体変化監視。',
                'tracking_dashboard': '物体追跡ダッシュボード',
                'tracking_dashboard_desc': '詳細な分析とレポート機能を備えた包括的な追跡インターフェース。',
                
                // Mode Features
                'upload_capture_images': '2つの画像をアップロードまたは撮影',
                'detailed_analysis': '詳細な物体検出分析',
                'side_by_side_comparison': '並列比較レポート',
                'adjustable_parameters': '調整可能な検出パラメータ',
                'live_camera_processing': 'ライブカメラフィード処理',
                'real_time_tracking': 'リアルタイム物体追跡',
                'instant_feedback': '瞬時の検出フィードバック',
                'fps_performance': '高FPSパフォーマンス',
                'baseline_monitoring': 'ベースライン物体監視',
                'change_alerts': 'リアルタイム変更アラート',
                'inventory_tracking': '在庫追跡機能',
                'activity_logging': '詳細なアクティビティログ',
                'comprehensive_analytics': '包括的な追跡分析',
                'export_reports': 'レポートとデータのエクスポート',
                'multi_session_support': 'マルチセッションサポート',
                'advanced_filtering': '高度なフィルタリングオプション',
                
                // Action Buttons
                'start_image_comparison': '画像比較を開始',
                'start_video_detection': '動画検出を開始',
                'start_live_tracking': 'ライブ追跡を開始',
                'start_tracking_dashboard': '追跡ダッシュボードを開始',
                'select': '選択',
                
                // Workflow Steps
                'step_1_first_image': 'ステップ1: 最初の画像をアップロード',
                'step_2_second_image': 'ステップ2: 2番目の画像をアップロード',
                'step_3_compare': 'ステップ3: 結果を比較',
                'first_image': '最初の画像',
                'second_image': '2番目の画像',
                'compare_results': '結果を比較',
                'start_description': '物体検出のため、最初の画像をアップロード、撮影、または貼り付けして開始してください。',
                'second_description': '最初の画像と比較するため、2番目の画像をアップロード、撮影、または貼り付けしてください。',
                'both_processed': '両方の画像が分析されました。以下で比較結果を確認してください。',
                
                // Input Methods
                'upload_first_image': '最初の画像をアップロード',
                'upload_second_image': '2番目の画像をアップロード',
                'take_first_photo': '最初の写真を撮影',
                'take_second_photo': '2番目の写真を撮影',
                'paste_first_image': '最初の画像を貼り付け',
                'paste_second_image': '2番目の画像を貼り付け',
                
                // Live Tracking
                'live_video_feed': 'ライブ映像フィード',
                'start_camera': 'カメラ開始',
                'stop_camera': 'カメラ停止',
                'set_baseline': 'ベースライン設定',
                'start_tracking': '追跡開始',
                'stop_tracking': '追跡停止',
                'tracking_status': '追跡状態',
                'detection_settings': '検出設定',
                'confidence_threshold': '信頼度しきい値',
                'iou_threshold': 'IoUしきい値',
                'max_objects': '最大物体数',
                
                // Status and Counts
                'status_idle': 'ステータス: アイドル',
                'status_tracking': 'ステータス: 追跡中',
                'baseline_objects': 'ベースライン物体',
                'current_objects': '現在の物体',
                'missing': '不足',
                'new_objects': '新しい物体',
                'present': '存在',
                'object_status': '物体状態',
                'activity_log': 'アクティビティログ',
                'no_activity': 'アクティビティはありません',
                'download_log': 'アクティビティログをダウンロード',
                'changes_detected': '変更が検出されました',
                
                // Video Placeholders
                'click_start_camera': '「カメラ開始」をクリックしてライブ追跡を開始',
                'objects_detected': '個の物体',
                'fps': 'FPS',
                'unique_classes': '種類',
                
                // Common Actions
                'download': 'ダウンロード',
                'save': '保存',
                'reset': 'リセット',
                'continue': '続行',
                'cancel': 'キャンセル',
                'close': '閉じる',
                'ok': 'OK',
                'yes': 'はい',
                'no': 'いいえ',
                
                // Messages
                'processing': '処理中...',
                'loading': '読み込み中...',
                'error': 'エラー',
                'success': '成功',
                'warning': '警告',
                'info': '情報',
                
                // System Features
                'system_features': 'システム機能',
                'advanced_ai_detection': '高度なAI検出',
                'advanced_ai_desc': 'YOLO v12を搭載し、80以上のCOCO物体クラスで包括的な検出精度を実現。',
                'realtime_performance': 'リアルタイムパフォーマンス',
                'realtime_performance_desc': 'リアルタイム処理機能とカスタマイズ可能なパラメータにより速度を最適化。',
                'multidevice_access': 'マルチデバイスアクセス',
                'multidevice_access_desc': 'レスポンシブデザインとネットワークアクセスにより、デスクトップ、タブレット、モバイルデバイスで動作。',
                'network_access_available': 'ネットワークアクセス利用可能',
                'network_access_desc': 'ネットワーク上の他のデバイスからこのアプリケーションにアクセス',
                'view_network_guide': 'ネットワーク設定ガイドを表示',
                'live_tracking_monitor': 'ライブ追跡モニター',
                
                // Additional UI Elements
                'step_1_upload_first': 'ステップ1: 最初の画像をアップロード',
                'step_1_description': '物体検出のため、最初の画像をアップロード、撮影、または貼り付けして開始してください。',
                'camera_capture': 'カメラ撮影',
                'capture': '撮影',
                'detection_parameters': '検出パラメータ',
                'confidence_threshold_label': '信頼度しきい値:',
                'iou_threshold_label': 'IoUしきい値:',
                'max_detections_label': '最大検出数:',
                'detection_results': '検出結果',
                'original_image': '元の画像',
                'detected_objects': '検出された物体',
                'total_objects': '総物体数',
                'unique_classes_label': 'ユニーククラス',
                'object_counts_by_class': 'クラス別物体数',
                'detailed_detections': '詳細検出結果',
                'continue_to_image_2': '画像2に進む',
                'both_images_processed': '両方の画像が処理されました',
                'image_1': '画像1',
                'image_2': '画像2',
                'vs': '対',
                'objects_count': '個の物体',
                'view_detailed_comparison': '詳細比較を表示',
                'parameter_adjustment_optional': 'パラメータ調整（オプション）',
                'parameter_adjustment_description': 'より多くの物体を検出するために検出パラメータを調整します。値を下げると物体を多く検出しますが、誤検出も含む場合があります。',
                'new_confidence_threshold': '新しい信頼度しきい値:',
                'new_iou_threshold': '新しいIoUしきい値:',
                'new_max_detections': '新しい最大検出数:',
                'reanalyze_with_new_parameters': '新しいパラメータで再分析',
                'skip_adjustment': '調整をスキップ',
                'save_results': '結果を保存',
                'download_results_description': '検出結果と比較レポートをダウンロードします。',
                'report_preview': 'レポートプレビュー:',
                'download_report': 'レポートをダウンロード',
                'download_images': '画像をダウンロード',
                'start_over': '最初からやり直し',
                'image_comparison_title': '画像比較',
                'change_in_objects': '物体の変化',
                'class_changes': 'クラス変化',
                'new_objects_title': '新しい物体',
                'removed_objects': '削除された物体',
                'adjust_parameters': 'パラメータ調整',
                'start_new_comparison': '新しい比較を開始',
                'real_time_object_detection': 'リアルタイム物体検出',
                'real_time_description': 'カメラによるライブ物体検出。物体をリアルタイムで検出・強調表示します。',
                'start_camera': 'カメラ開始',
                'stop_camera': 'カメラ停止',
                'capture_screenshot': 'スクリーンショット撮影',
                'inventory_tracking': '在庫追跡',
                'monitor_changes_description': '時間経過による検出物体の変化を監視',
                'view_report': 'レポートを表示',
                'changes_detected_count': '件の変更を検出',
                'detection_settings': '検出設定',
                'confidence_short': '信頼度:',
                'iou_short': 'IoU:',
                'max_objects_label': '最大物体数:',
                'click_start_camera_description': '「カメラ開始」をクリックしてリアルタイム検出を開始',
                'objects_detected_label': '検出された物体',
                'fps_label': 'FPS',
                'unique_classes_stats': 'ユニーククラス',
                'live_detection_results': 'ライブ検出結果',
                'currently_detected': '現在検出中:',
                'object_counts': '物体数:',
                'no_objects_detected_yet': 'まだ物体が検出されていません',
                'start_detection_to_see_counts': '検出を開始してカウントを確認',
                'baseline_objects': 'ベースライン（開始時）:',
                'currently_detected_tracking': '現在検出中:',
                'no_baseline_set': 'ベースラインが設定されていません',
                'missing_items': '不足項目:',
                'new_items': '新しい項目:',
                'no_missing_items': '不足項目なし',
                'no_new_items': '新しい項目なし',
                'inventory_tracking_report': '在庫追跡レポート',
                'duration': '期間:',
                'total_changes': '総変更数:',
                'items_removed': '削除された項目:',
                'items_added': '追加された項目:',
                'change_timeline': '変更タイムライン:',
                'no_changes_recorded': '変更は記録されていません',
                'download_tracking_report': 'レポートをダウンロード',
                'back_to_mode_selection': 'モード選択に戻る',
                'processing_image': '画像処理中...',
                'view_summary': '概要を表示',
                'tracking_results': '在庫追跡結果',
                'step_2_second_image': 'ステップ2: 2番目の画像をアップロード',
                'both_processed': '両方の画像が分析されました。以下で比較結果をご確認ください。'
            }
        };
        
        this.initializeLanguage();
    }
    
    initializeLanguage() {
        // Apply saved language on page load
        this.applyTranslations();
        this.updateLanguageToggle();
    }
    
    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'en' ? 'jp' : 'en';
        localStorage.setItem('app_language', this.currentLanguage);
        this.applyTranslations();
        this.updateLanguageToggle();
    }
    
    getCurrentLanguage() {
        return this.currentLanguage;
    }
    
    translate(key) {
        return this.translations[this.currentLanguage][key] || key;
    }
    
    applyTranslations() {
        // Update all elements with data-translate attribute
        const elements = document.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            const translation = this.translate(key);
            
            // Handle different types of content
            if (element.tagName === 'INPUT' && (element.type === 'button' || element.type === 'submit')) {
                element.value = translation;
            } else if (element.hasAttribute('placeholder')) {
                element.placeholder = translation;
            } else if (element.hasAttribute('title')) {
                element.title = translation;
            } else {
                element.textContent = translation;
            }
        });
        
        // Update specific elements by ID (for compatibility)
        this.updateSpecificElements();
        
        // Update document title
        const titleElement = document.querySelector('title');
        if (titleElement && titleElement.textContent.includes('Object Detection')) {
            titleElement.textContent = this.translate('app_title');
        }
        
        // Update HTML lang attribute
        document.documentElement.lang = this.currentLanguage === 'jp' ? 'ja' : 'en';
    }
    
    updateSpecificElements() {
        // Handle specific elements that might not use data-translate
        const specificUpdates = {
            'upload-text': () => {
                const step = this.getCurrentStep();
                return step === 1 ? 'upload_first_image' : 'upload_second_image';
            },
            'camera-text': () => {
                const step = this.getCurrentStep();
                return step === 1 ? 'take_first_photo' : 'take_second_photo';
            },
            'paste-text': () => {
                const step = this.getCurrentStep();
                return step === 1 ? 'paste_first_image' : 'paste_second_image';
            }
        };
        
        Object.entries(specificUpdates).forEach(([id, keyFunc]) => {
            const element = document.getElementById(id);
            if (element) {
                const key = typeof keyFunc === 'function' ? keyFunc() : keyFunc;
                element.textContent = this.translate(key);
            }
        });
        
        // Update workflow UI if app exists
        if (window.app && typeof window.app.updateWorkflowUI === 'function') {
            window.app.updateWorkflowUI();
        }
    }
    
    getCurrentStep() {
        // Helper function to determine current workflow step
        const activeStep = document.querySelector('.step.active');
        if (activeStep && activeStep.id === 'step2') return 2;
        return 1;
    }
    
    updateLanguageToggle() {
        const languageButtons = document.querySelectorAll('#language-toggle, .language-toggle');
        languageButtons.forEach(button => {
            button.textContent = this.translate('language_toggle');
            button.setAttribute('title', this.currentLanguage === 'en' ? 'Switch to Japanese' : 'Switch to English');
        });
    }
    
    // Method to add translation support to dynamically created content
    translateDynamicContent(container) {
        const elements = container.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            element.textContent = this.translate(key);
        });
    }
}

// Initialize translation manager when DOM is loaded
let translationManager;

document.addEventListener('DOMContentLoaded', () => {
    translationManager = new TranslationManager();
    
    // Add event listeners to language toggle buttons
    document.querySelectorAll('#language-toggle, .language-toggle').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            translationManager.toggleLanguage();
        });
    });
});

// Export for use in other scripts
window.TranslationManager = TranslationManager;
window.translationManager = translationManager;
