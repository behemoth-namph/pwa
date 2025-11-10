# PWA Demo - Ứng dụng Web Tiến tiến

Một ứng dụng Progressive Web App (PWA) demo với các tính năng hiện đại:

## 🚀 Tính năng

### 📷 Camera
- Truy cập camera của thiết bị
- Chụp ảnh và lưu trữ
- Hỗ trợ cả camera trước và sau

### 👆 Xác thực Sinh trắc học (Fingerprint)
- Xác thực bằng vân tay hoặc Face ID
- Sử dụng WebAuthn API
- Bảo mật cao với mã hóa

### 🔔 Push Notifications
- Nhận thông báo đẩy
- Hoạt động ngay cả khi app đóng
- Hỗ trợ rich notifications với actions

### 🤖 Liveness Detection
- Phát hiện người dùng thật
- Kiểm tra chớp mắt, di chuyển đầu
- Chống deepfake và ảnh tĩnh

## 💻 Cài đặt và Chạy

1. Clone hoặc tải xuống project
2. Mở terminal trong thư mục project
3. Chạy một web server (ví dụ với Python):
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Python 2
   python -m SimpleHTTPServer 8000
   
   # Node.js (nếu có npx)
   npx serve .
   ```
4. Mở trình duyệt và truy cập `http://localhost:8000`

## 📱 Cài đặt như PWA

1. Mở ứng dụng trên trình duyệt di động
2. Nhấn "Thêm vào màn hình chính" hoặc "Install App"
3. Ứng dụng sẽ hoạt động như một app native

## 🛠 Công nghệ sử dụng

- **HTML5** - Cấu trúc và semantic markup
- **CSS3** - Styling responsive và modern
- **JavaScript ES6+** - Logic ứng dụng
- **Service Worker** - Offline functionality và push notifications
- **Web APIs**:
  - getUserMedia (Camera)
  - WebAuthn (Biometric Authentication)
  - Notification API
  - Push API
  - Web App Manifest

## 🌐 Tính tương thích

### Camera
- ✅ Chrome, Firefox, Safari (iOS 11+)
- ✅ Edge, Opera
- ⚠️ Cần HTTPS cho production

### WebAuthn/Fingerprint
- ✅ Chrome 67+, Firefox 60+
- ✅ Safari 14+, Edge 18+
- ✅ iOS Safari 14+, Android Chrome

### Push Notifications
- ✅ Chrome, Firefox, Edge
- ❌ Safari (iOS) - không hỗ trợ Web Push
- ✅ Safari (macOS 13+)

### Liveness Detection
- ✅ Tất cả trình duyệt hỗ trợ getUserMedia
- 📝 Implementation đơn giản, có thể mở rộng với ML

## 🔒 Bảo mật

- Tất cả tính năng camera/microphone cần quyền người dùng
- WebAuthn sử dụng mã hóa công khai
- Service Worker chạy trong sandbox riêng biệt
- HTTPS bắt buộc cho hầu hết các tính năng

## 📝 Ghi chú

- Ứng dụng demo này chỉ mang tính chất giáo dục
- Liveness detection được đơn giản hóa (không sử dụng AI thật)
- Để sử dụng trong production, cần thêm backend và cơ sở dữ liệu

## 🔄 Roadmap

- [ ] Thêm face recognition với TensorFlow.js
- [ ] Tích hợp với backend API
- [ ] Cải thiện liveness detection với AI
- [ ] Thêm encrypted storage
- [ ] Dark mode support