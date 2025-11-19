
# Traveling App
Xây dựng ứng dụng du lịch


## Tech Stack

**Frontend:** React Native (Expo), TypeScript

**Backend:** Node.js, Express, Mongoose (MongoDB)  

**Database:** MongoDB Atlas  

## Cấu trúc dự án

```
Nhom15-TravelingApp/

├── backend/ # Server API - Node.js + TypeScript
│ ├── build/ # Mã đã biên dịch
│ ├── config/ # Cấu hình (DB, môi trường,...)
│ ├── controllers/ # Logic điều khiển các route
│ ├── middleware/ # Xử lý xác thực, lỗi, logging
│ ├── model/ # Định nghĩa schema (Mongoose)
│ ├── .env # Biến môi trường (PORT, DB_URI,...)
│ ├── index.ts # Điểm khởi động backend
│ ├── package.json
│ └── tsconfig.json

├── frontend/ # Ứng dụng React Native (Expo)
│ ├── .expo/ # Cấu hình Expo
│ ├── assets/ # Hình ảnh, icon
│ ├── components/ # Các component tái sử dụng
│ ├── config/ # Cấu hình route
│ ├── constants/ # Màu sắc, font, hằng số
│ ├── data/ # Dữ liệu mẫu
│ ├── screens/ # Các màn hình chính
│ ├── types/ # Định nghĩa TypeScript
│ ├── App.tsx # File khởi đầu ứng dụng
│ ├── index.ts # Entry cho Expo
│ ├── package.json
│ └── tsconfig.json
```
## Hướng dẫn

Clone project này

```bash
  git clone https://github.com/btp142/Nhom15-TravelingApp.git
```

### Front-end

Vào thư mục frontend 

```bash
  cd frontend
```

Cài thư viện

```bash
  npm install
```

Thay config

Mở terminal của máy và gõ lệnh

```bash
  ipconfig
```

Copy IPv4 Address ví dụ

```bash
  192.168.100.39
```

Vào thư mục config và thay bằng ip của mình

Chạy server

```bash
  npm start
```

### Back-end
Vào thư mục backend 

```bash
  cd backend
```

Cài thư viện

```bash
  npm install
```

```bash
  tsc
```

Chạy server

```bash
  npm start
```

## Tác giả

- [@btp142](https://github.com/btp142)
- [@Minhhieu1001](https://github.com/Minhhieu1001)