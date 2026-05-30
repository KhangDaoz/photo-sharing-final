# Frontend Documentation

Tài liệu này mô tả phần frontend hiện tại của dự án photo-sharing.

## 1. Tổng quan

Frontend được xây dựng bằng:

- React 18
- React Router v6
- Material UI (MUI)
- Emotion cho styling

Điểm khởi chạy chính là thư mục `frontend/`.

## 2. Cấu trúc chính

Frontend hiện có các phần sau:

- `frontend/src/index.js`: render ứng dụng React vào DOM
- `frontend/src/App.js`: bọc ứng dụng trong `Router`
- `frontend/src/components/AppLayout`: điều phối layout, routes và state đăng nhập
- `frontend/src/components/LoginRegister`: form đăng nhập và đăng ký
- `frontend/src/components/ProtectedRoute`: chặn route nếu chưa đăng nhập
- `frontend/src/components/TopBar`: thanh trên cùng, logout và upload ảnh
- `frontend/src/components/UserList`: danh sách người dùng
- `frontend/src/components/UserDetail`: thông tin chi tiết user
- `frontend/src/components/UserPhotos`: danh sách ảnh và comment của user
- `frontend/src/lib/fetchModelData.js`: helper gọi API backend

## 3. Khởi động ứng dụng

Chạy frontend từ thư mục `frontend/`:

```bash
npm install
npm start
```

Script hiện tại trong `package.json`:

- `start`: `react-scripts start`
- `build`: `react-scripts build`
- `eject`: `react-scripts eject`

Ứng dụng chạy ở:

```bash
http://localhost:3000/
```

## 4. Kết nối backend

Frontend gọi API qua helper `frontend/src/lib/fetchModelData.js`.

Base URL hiện tại là:

```js
https://ndrkvt-5001.csb.app/api
```

Lưu ý:

- mọi request mặc định gắn `Authorization: Bearer <token>` nếu có token trong `localStorage`
- request có body object sẽ được tự động `JSON.stringify(...)`
- upload ảnh dùng `FormData` thì không gắn `Content-Type` thủ công

## 5. Xác thực và phiên đăng nhập

Sau khi đăng nhập thành công, frontend lưu vào `localStorage`:

- `authToken`
- `authUser`

`AppLayout` sẽ đọc `authUser` từ `localStorage` khi khởi tạo để giữ trạng thái đăng nhập sau khi reload.

### Luồng đăng nhập

Form đăng nhập gọi:

```http
POST /api/admin/login
```

Nếu thành công:

- lưu token và user vào `localStorage`
- cập nhật state user ở `AppLayout`
- điều hướng tới trang `/users/:userId`

### Luồng đăng xuất

Nút logout trên `TopBar` gọi:

```http
POST /api/admin/logout
```

Sau đó frontend:

- xóa `authToken`
- xóa `authUser`
- đưa người dùng về `/login`

## 6. Routing

Các route chính hiện có:

- `/login`: màn hình đăng nhập và đăng ký
- `/users`: danh sách user
- `/users/:userId`: trang chi tiết user
- `/photos/:userId`: trang ảnh của user
- `*`: tự chuyển hướng về `/users` nếu đã đăng nhập, hoặc `/login` nếu chưa đăng nhập

### Route bảo vệ

`ProtectedRoute` sẽ redirect về `/login` nếu chưa có `user`.

## 7. Luồng giao diện

### 7.1. AppLayout

`AppLayout` là component trung tâm của frontend. Nó:

- giữ state `user`
- giữ state `photoRefresh` để yêu cầu tải lại danh sách ảnh sau khi upload
- render `TopBar`
- khai báo routes bằng `react-router-dom`

### 7.2. TopBar

`TopBar` hiển thị:

- tên ứng dụng
- tiêu đề ngữ cảnh theo trang hiện tại
- nút upload ảnh khi đã đăng nhập
- nút logout

Khi upload ảnh thành công, `TopBar` gọi callback `onPhotoUploaded` để báo cho `AppLayout` tăng `photoRefresh`.

### 7.3. LoginRegister

Component này chứa 2 tab:

- Sign In
- Register

Luồng đăng ký gọi:

```http
POST /api/user
```

Các trường bắt buộc ở form đăng ký gồm:

- `login_name`
- `password`
- `first_name`
- `last_name`

Mật khẩu đăng ký được kiểm tra xác nhận ở phía frontend trước khi gửi đi.

## 8. Upload ảnh

Nút Add Photo trong `TopBar` mở hộp thoại chọn file ảnh.

Frontend upload ảnh bằng:

```http
POST /api/photos/new
```

Request dùng `multipart/form-data` với field:

- `file`

Sau khi upload xong, frontend quay lại trang ảnh của user hiện tại và kích hoạt refresh dữ liệu.

## 9. Ghi chú triển khai

- Ứng dụng hiện phụ thuộc vào backend đã có sẵn và đúng base URL trong `fetchModelData.js`
- Nếu đổi môi trường backend, cần cập nhật `API_BASE`
- Frontend đang dùng tên khóa `authToken` và `authUser` trong `localStorage`, nên các thay đổi liên quan đến auth cần giữ nhất quán với các component hiện tại
