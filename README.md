# Photo Sharing

Ứng dụng chia sẻ ảnh gồm 2 phần:

- `backend/`: API Node.js + Express + MongoDB
- `frontend/`: giao diện React

## Chạy dự án

### 1. Backend

```bash
cd backend
npm install
npm start
```

Backend mặc định chạy ở `http://localhost:5001`.

### 2. Frontend

```bash
cd frontend
npm install
npm start
```

Frontend mặc định chạy ở `http://localhost:3000`.

## Ghi chú

- Tài liệu backend: [docs/backend.md](docs/backend.md)
- Tài liệu frontend: [docs/frontend.md](docs/frontend.md)
- Frontend hiện đang gọi API qua base URL được khai báo trong `frontend/src/lib/fetchModelData.js`.