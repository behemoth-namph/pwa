// PWA Demo App - Main JavaScript File
class PWADemo {
    constructor() {
        this.cameraStream = null;
        this.livenessStream = null;
        this.isBlinkDetectionActive = false;
        this.blinkCount = 0;
        this.livenessSteps = ['blink', 'turn_left', 'turn_right', 'nod'];
        this.currentLivenessStep = 0;
        this.isLivenessActive = false;
        
        this.init();
    }

    init() {
        this.registerServiceWorker();
        this.setupPWAInstallPrompt();
        this.setupEventListeners();
        this.checkBrowserSupport();
    }

    // Service Worker Registration
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered:', registration);
                
                // Listen for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showStatus('Có bản cập nhật mới! Tải lại trang để áp dụng.', 'info');
                        }
                    });
                });
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }

    // PWA Install Prompt
    setupPWAInstallPrompt() {
        let deferredPrompt;
        const installPrompt = document.getElementById('installPrompt');
        const installBtn = document.getElementById('installBtn');

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            installPrompt.classList.remove('hidden');
        });

        installBtn.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                if (outcome === 'accepted') {
                    this.showStatus('Ứng dụng đã được cài đặt!', 'success');
                }
                deferredPrompt = null;
                installPrompt.classList.add('hidden');
            }
        });

        // Hide install prompt if already installed
        window.addEventListener('appinstalled', () => {
            installPrompt.classList.add('hidden');
            this.showStatus('Ứng dụng đã được cài đặt thành công!', 'success');
        });
    }

    // Event Listeners
    setupEventListeners() {
        // Camera functionality
        document.getElementById('cameraBtn').addEventListener('click', () => this.toggleCamera());
        document.getElementById('captureBtn').addEventListener('click', () => this.capturePhoto());

        // Fingerprint/Biometric authentication
        document.getElementById('fingerprintBtn').addEventListener('click', () => this.authenticateWithBiometric());

        // Push notifications
        document.getElementById('notificationBtn').addEventListener('click', () => this.setupPushNotifications());
        document.getElementById('sendNotificationBtn').addEventListener('click', () => this.sendTestNotification());

        // Liveness detection
        document.getElementById('livenessBtn').addEventListener('click', () => this.startLivenessDetection());
    }

    // Check browser support for features
    checkBrowserSupport() {
        const features = {
            camera: 'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices,
            webauthn: 'credentials' in navigator && 'create' in navigator.credentials,
            notifications: 'Notification' in window,
            serviceWorker: 'serviceWorker' in navigator
        };

        // Update UI based on feature support
        if (!features.camera) {
            this.disableFeature('cameraBtn', 'Camera không được hỗ trợ');
        }
        if (!features.webauthn) {
            this.disableFeature('fingerprintBtn', 'WebAuthn không được hỗ trợ');
        }
        if (!features.notifications) {
            this.disableFeature('notificationBtn', 'Notifications không được hỗ trợ');
        }

        console.log('Browser support:', features);
    }

    // === CAMERA FUNCTIONALITY ===
    async toggleCamera() {
        const cameraBtn = document.getElementById('cameraBtn');
        const cameraView = document.getElementById('cameraView');
        const captureBtn = document.getElementById('captureBtn');

        if (!this.cameraStream) {
            try {
                this.cameraStream = await navigator.mediaDevices.getUserMedia({
                    video: { 
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                        facingMode: 'user'
                    }
                });
                
                cameraView.srcObject = this.cameraStream;
                cameraView.classList.remove('hidden');
                captureBtn.classList.remove('hidden');
                cameraBtn.textContent = 'Tắt Camera';
                
                this.showStatus('Camera đã được kích hoạt', 'success', 'cameraStatus');
            } catch (error) {
                this.showStatus(`Lỗi camera: ${error.message}`, 'error', 'cameraStatus');
            }
        } else {
            this.stopCamera();
        }
    }

    stopCamera() {
        if (this.cameraStream) {
            this.cameraStream.getTracks().forEach(track => track.stop());
            this.cameraStream = null;
            
            const cameraView = document.getElementById('cameraView');
            const captureBtn = document.getElementById('captureBtn');
            const cameraBtn = document.getElementById('cameraBtn');
            
            cameraView.classList.add('hidden');
            captureBtn.classList.add('hidden');
            cameraBtn.textContent = 'Mở Camera';
            
            this.showStatus('Camera đã được tắt', 'info', 'cameraStatus');
        }
    }

    capturePhoto() {
        const video = document.getElementById('cameraView');
        const canvas = document.createElement('canvas');
        const capturedImage = document.getElementById('capturedImage');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);

        const imageDataUrl = canvas.toDataURL('image/png');
        capturedImage.src = imageDataUrl;
        capturedImage.classList.remove('hidden');

        this.showStatus('Ảnh đã được chụp thành công!', 'success', 'cameraStatus');

        // Optional: Download the image
        const link = document.createElement('a');
        link.download = `photo-${new Date().getTime()}.png`;
        link.href = imageDataUrl;
        // Uncomment the next line if you want auto-download
        // link.click();
    }

    // === BIOMETRIC AUTHENTICATION ===
    async authenticateWithBiometric() {
        try {
            // Check if WebAuthn is supported
            if (!window.PublicKeyCredential) {
                throw new Error('WebAuthn không được hỗ trợ trên thiết bị này');
            }

            this.showStatus('Đang chuẩn bị xác thực...', 'info', 'fingerprintStatus');

            // Check if biometric authentication is available
            const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
            if (!available) {
                throw new Error('Xác thực sinh trắc học không khả dụng');
            }

            // Create credential for registration (first time)
            const challenge = new Uint8Array(32);
            crypto.getRandomValues(challenge);

            const publicKeyCredentialCreationOptions = {
                challenge: challenge,
                rp: {
                    name: "PWA Demo",
                    id: window.location.hostname,
                },
                user: {
                    id: new TextEncoder().encode("user123"),
                    name: "demo@example.com",
                    displayName: "Demo User",
                },
                pubKeyCredParams: [{alg: -7, type: "public-key"}],
                authenticatorSelection: {
                    authenticatorAttachment: "platform",
                    userVerification: "required"
                },
                timeout: 60000,
                attestation: "direct"
            };

            try {
                const credential = await navigator.credentials.create({
                    publicKey: publicKeyCredentialCreationOptions
                });
                
                this.showStatus('Xác thực sinh trắc học thành công! ✅', 'success', 'fingerprintStatus');
                console.log('Credential created:', credential);
            } catch (createError) {
                // If creation fails, try authentication with existing credential
                const authOptions = {
                    challenge: challenge,
                    timeout: 60000,
                    userVerification: "required",
                    rpId: window.location.hostname
                };

                try {
                    const authCredential = await navigator.credentials.get({
                        publicKey: authOptions
                    });
                    this.showStatus('Xác thực thành công! ✅', 'success', 'fingerprintStatus');
                } catch (authError) {
                    throw new Error('Xác thực thất bại. Vui lòng thử lại.');
                }
            }

        } catch (error) {
            this.showStatus(`Lỗi xác thực: ${error.message}`, 'error', 'fingerprintStatus');
            console.error('Biometric authentication error:', error);
        }
    }

    // === PUSH NOTIFICATIONS ===
    async setupPushNotifications() {
        try {
            // Request notification permission
            const permission = await Notification.requestPermission();
            if (permission !== 'granted') {
                throw new Error('Người dùng từ chối quyền thông báo');
            }

            // Register for push notifications
            if ('serviceWorker' in navigator && 'PushManager' in window) {
                const registration = await navigator.serviceWorker.ready;
                
                // Subscribe to push notifications
                const subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: this.urlBase64ToUint8Array('BEl62iUYgUivxIkv69yViEuiBIa40HI0DLLaMgoLuXYiDJNEGaEJb_ZYX3XcCbVXTz9c4XCj8e_dJy4DKVNlnH8')
                });

                console.log('Push subscription:', subscription);
                this.showStatus('Đã đăng ký thông báo thành công!', 'success', 'notificationStatus');
                
                // Show test notification button
                document.getElementById('sendNotificationBtn').classList.remove('hidden');
                
                // Store subscription (in real app, send to server)
                localStorage.setItem('pushSubscription', JSON.stringify(subscription));
            }
        } catch (error) {
            this.showStatus(`Lỗi đăng ký thông báo: ${error.message}`, 'error', 'notificationStatus');
        }
    }

    // Helper function for push subscription
    urlBase64ToUint8Array(base64String) {
        const padding = '='.repeat((4 - base64String.length % 4) % 4);
        const base64 = (base64String + padding)
            .replace(/\-/g, '+')
            .replace(/_/g, '/');

        const rawData = window.atob(base64);
        const outputArray = new Uint8Array(rawData.length);

        for (let i = 0; i < rawData.length; ++i) {
            outputArray[i] = rawData.charCodeAt(i);
        }
        return outputArray;
    }

    sendTestNotification() {
        if ('serviceWorker' in navigator && 'PushManager' in window) {
            navigator.serviceWorker.ready.then(registration => {
                // Simulate a push message by posting to the service worker
                registration.active.postMessage({
                    type: 'SHOW_NOTIFICATION',
                    payload: {
                        title: 'PWA Demo',
                        body: 'Đây là thông báo test từ ứng dụng PWA! 🚀',
                        icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTkyIiBoZWlnaHQ9IjE5MiIgdmlld0JveD0iMCAwIDE5MiAxOTIiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxOTIiIGhlaWdodD0iMTkyIiByeD0iMjAiIGZpbGw9IiMyMTk2RjMiLz4KPHN2ZyB4PSI0OCIgeT0iNDgiIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMTIgMkM2LjQ4IDIgMiA2LjQ4IDIgMTJTNi40OCAyMiAxMiAyMiAyMiAxNy41MiAyMiAxMiAxNy41MiAyIDEyIDJaTTEwIDE3TDUgMTJMMTMgMTJMMTAgMTdaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+'
                    }
                });
            });

            // Also show a direct browser notification
            new Notification('PWA Demo', {
                body: 'Thông báo test đã được gửi thành công! ✅',
                icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTkyIiBoZWlnaHQ9IjE5MiIgdmlld0JveD0iMCAwIDE5MiAxOTIiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxOTIiIGhlaWdodD0iMTkyIiByeD0iMjAiIGZpbGw9IiMyMTk2RjMiLz4KPHN2ZyB4PSI0OCIgeT0iNDgiIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8cGF0aCBkPSJNMTIgMkM2LjQ4IDIgMiA2LjQ4IDIgMTJTNi40OCAyMiAxMiAyMiAyMiAxNy41MiAyMiAxMiAxNy41MiAyIDEyIDJaTTEwIDE3TDUgMTJMMTMgMTJMMTAgMTdaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+',
                vibrate: [200, 100, 200]
            });

            this.showStatus('Thông báo test đã được gửi!', 'success', 'notificationStatus');
        }
    }

    // === LIVENESS DETECTION ===
    async startLivenessDetection() {
        try {
            this.livenessStream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });

            const livenessView = document.getElementById('livenessView');
            const instructions = document.getElementById('livenessInstructions');
            const instructionText = document.getElementById('instructionText');
            
            livenessView.srcObject = this.livenessStream;
            livenessView.classList.remove('hidden');
            instructions.classList.remove('hidden');
            
            this.currentLivenessStep = 0;
            this.isLivenessActive = true;
            
            this.showStatus('Kiểm tra liveness đang hoạt động...', 'info', 'livenessStatus');
            this.runLivenessSteps();

        } catch (error) {
            this.showStatus(`Lỗi liveness: ${error.message}`, 'error', 'livenessStatus');
        }
    }

    runLivenessSteps() {
        if (!this.isLivenessActive || this.currentLivenessStep >= this.livenessSteps.length) {
            this.completeLivenessDetection();
            return;
        }

        const instructionText = document.getElementById('instructionText');
        const currentStep = this.livenessSteps[this.currentLivenessStep];
        
        let instruction = '';
        switch (currentStep) {
            case 'blink':
                instruction = 'Chớp mắt 2 lần';
                this.detectBlinks();
                break;
            case 'turn_left':
                instruction = 'Quay đầu sang trái';
                break;
            case 'turn_right':
                instruction = 'Quay đầu sang phải';
                break;
            case 'nod':
                instruction = 'Gật đầu';
                break;
        }

        instructionText.textContent = instruction;
        
        // Auto-advance after 3 seconds (simplified detection)
        setTimeout(() => {
            if (this.isLivenessActive) {
                this.currentLivenessStep++;
                this.runLivenessSteps();
            }
        }, 3000);
    }

    detectBlinks() {
        // Simplified blink detection (in reality, you'd use computer vision libraries)
        this.blinkCount = 0;
        const blinkDetection = setInterval(() => {
            this.blinkCount++;
            if (this.blinkCount >= 2 || !this.isLivenessActive) {
                clearInterval(blinkDetection);
            }
        }, 1500);
    }

    completeLivenessDetection() {
        this.isLivenessActive = false;
        
        if (this.livenessStream) {
            this.livenessStream.getTracks().forEach(track => track.stop());
            this.livenessStream = null;
        }

        const livenessView = document.getElementById('livenessView');
        const instructions = document.getElementById('livenessInstructions');
        const livenessBtn = document.getElementById('livenessBtn');
        
        livenessView.classList.add('hidden');
        instructions.classList.add('hidden');
        
        this.showStatus('Kiểm tra liveness hoàn thành thành công! ✅', 'success', 'livenessStatus');
        livenessBtn.textContent = 'Kiểm tra lại';
        
        setTimeout(() => {
            livenessBtn.textContent = 'Bắt đầu kiểm tra';
        }, 3000);
    }

    // === UTILITY FUNCTIONS ===
    showStatus(message, type, targetId = null) {
        const statusElement = targetId ? document.getElementById(targetId) : document.createElement('div');
        
        statusElement.className = `status ${type}`;
        statusElement.textContent = message;
        statusElement.classList.remove('hidden');

        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (targetId) {
                statusElement.classList.add('hidden');
            }
        }, 5000);
    }

    disableFeature(buttonId, reason) {
        const button = document.getElementById(buttonId);
        button.disabled = true;
        button.textContent = reason;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PWADemo();
});

// Handle service worker messages
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', event => {
        if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
            // Handle service worker messages if needed
            console.log('Received message from service worker:', event.data);
        }
    });
}