# Backend Documentation

Tài liệu này mô tả phần backend hiện tại của dự án photo-sharing sau khi đã hoàn thiện ở mức cơ bản.

## 1. Tổng quan

Backend được xây dựng bằng:

- Node.js
- Express 5
- MongoDB Atlas qua Mongoose
- JWT cho xác thực
- bcrypt cho mã hóa mật khẩu
- multer cho upload ảnh

Điểm khởi chạy chính là `backend/index.js`.

## 2. Cấu trúc chính

Backend hiện có các phần sau:

- `backend/index.js`: khởi tạo Express app, gắn middleware, mount routes và mở cổng `5001`
- `backend/db/dbConnect.js`: kết nối MongoDB Atlas
- `backend/models/user.model.js`: schema người dùng
- `backend/models/photo.model.js`: schema ảnh và comment
- `backend/middlewares/auth.middleware.js`: kiểm tra JWT
- `backend/middlewares/upload.middleware.js`: lưu file ảnh vào thư mục `images/`
- `backend/routes/user.route.js`: đăng ký, lấy danh sách user, lấy user theo id
- `backend/routes/photo.route.js`: lấy ảnh theo user, thêm comment, upload ảnh mới
- `backend/routes/admin.route.js`: login/logout cho luồng admin, hiện đang dùng cùng logic với user login

## 3. Khởi động ứng dụng

Chạy backend từ thư mục `backend/`:

```bash
npm install
npm start
```

Script hiện tại trong `package.json`:

- `start`: `node index.js`
- `dev`: `nodemon index.js`

Server chạy ở:

```bash
http://localhost:5001/
```

Endpoint gốc trả về:

```json
"Server is running..."
```

## 4. Kết nối CSDL

Backend kết nối MongoDB Atlas bằng `mongoose.connect(...)` trong `backend/db/dbConnect.js`.

Lưu ý:

- URI hiện được khai báo trực tiếp trong file kết nối
- Nếu chuyển môi trường, nên đưa URI sang biến môi trường để an toàn hơn

## 5. Xác thực

Backend dùng JWT với secret hiện tại là `somethingimportant`.

### Header yêu cầu

Các route cần đăng nhập đều đọc token từ header:

```http
Authorization: Bearer <token>
```

### Middleware

`verifyToken` sẽ:

- tách token từ header `Authorization`
- verify token bằng JWT secret
- gán payload vào `req.user`
- trả về `403` nếu thiếu hoặc token không hợp lệ

## 6. API endpoints

### 6.1. Root

```http
GET /
```

Phản hồi:

```json
"Server is running..."
```

### 6.2. User routes

Base path: `/api/user`

#### Đăng ký user

```http
POST /api/user
```

Body mẫu:

```json
{
  "login_name": "demo",
  "password": "123456",
  "first_name": "Demo",
  "last_name": "User",
  "location": "Hanoi",
  "description": "Photographer",
  "occupation": "Developer"
}
```

Ràng buộc hiện tại:

- `login_name`, `password`, `first_name`, `last_name` là bắt buộc
- `login_name` phải chưa tồn tại
- mật khẩu được hash bằng `bcrypt`

Phản hồi thành công chỉ trả về:

- `_id`
- `login_name`
- `first_name`
- `last_name`

#### Danh sách user

```http
GET /api/user/list
```

Yêu cầu token hợp lệ.

Phản hồi là danh sách user với các trường:

- `_id`
- `first_name`
- `last_name`

#### Chi tiết user theo id

```http
GET /api/user/:id
```

Yêu cầu token hợp lệ.

### 6.3. Auth routes

Base path: `/api/user`

#### Login

```http
POST /api/user/login
```

Body mẫu:

```json
{
  "login_name": "demo",
  "password": "123456"
}
```

Nếu đúng thông tin, API trả về:

- `_id`
- `first_name`
- `last_name`
- `login_name`
- `token`

#### Logout

```http
POST /api/user/logout
```

Hiện tại chỉ trả về thông báo logout thành công ở phía server.

### 6.4. Admin routes

Base path: `/api/admin`

Các route hiện tại tương tự luồng login/logout:

```http
POST /api/admin/login
POST /api/admin/logout
```

Hiện logic đang trùng với user auth route.

### 6.5. Photo routes

Base path: `/api/photos`

#### Lấy ảnh của một user

```http
GET /api/photos/photosOfUser/:id
```

Yêu cầu token hợp lệ.

Trả về danh sách ảnh của user kèm comments đã được map sang thông tin người bình luận.

#### Thêm comment vào ảnh

```http
POST /api/photos/commentsOfPhoto/:photo_id
```

Yêu cầu token hợp lệ.

Body mẫu:

```json
{
  "comment": "Nice photo!"
}
```

Ràng buộc:

- comment không được rỗng
- ảnh phải tồn tại

#### Upload ảnh mới

```http
POST /api/photos/new
```

Yêu cầu token hợp lệ.

Upload dùng `multipart/form-data` với field:

- `file`

Ảnh được lưu vào thư mục `images/` trong backend.

## 7. Data models

### 7.1. User

Schema user gồm:

- `login_name` - bắt buộc, unique
- `password` - bắt buộc, lưu dạng hash
- `first_name` - bắt buộc
- `last_name` - bắt buộc
- `location` - tùy chọn
- `description` - tùy chọn
- `occupation` - tùy chọn

### 7.2. Photo

Schema photo gồm:

- `file_name`
- `date_time`
- `user_id`
- `comments`

### 7.3. Comment

Schema comment lồng trong photo gồm:

- `comment`
- `date_time`
- `user_id`

## 8. Upload ảnh

Middleware upload dùng `multer` và tự tạo thư mục đích nếu chưa tồn tại.

Hiện tại:

- file được lưu trong `backend/images/`
- tên file được tạo theo timestamp + số ngẫu nhiên

## 9. Ghi chú hiện trạng

- CSDL và JWT secret đang để trực tiếp trong code
- `admin` route và `user` login route đang dùng cùng logic
- `logout` hiện tại là logout ở phía client logic, chưa có blacklist token ở server
- `npm test` trong backend hiện chưa được thiết lập

## 10. Gợi ý cải tiến tiếp theo

- đưa MongoDB URI và JWT secret sang biến môi trường
- tách riêng auth middleware dùng chung cho user/admin nếu cần
- bổ sung test cho login, register, comment, upload ảnh
- chuẩn hóa response errors để frontend dễ xử lý hơn
