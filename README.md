# 🎄 Christmas Gift (`WishfulTree`)

Nền tảng cây thông Giáng Sinh 3D tương tác, studio viết thiệp chúc Giáng Sinh và sân chơi 3D multiplayer trực tuyến.

## Cấu trúc dự án

```text
christmas-gift/
├── frontend/                   # Next.js, Three.js / React Three Fiber, Tailwind CSS, Cloudflare Workers (OpenNext)
├── backend/                    # NestJS 10 REST API, Socket.IO multiplayer gateway, SSE notifications
├── DESIGN.md                   # Quy chuẩn hệ thống giao diện (tokens, màu sắc, typography)
└── docker-compose.backend.yml  # Stack Docker (NestJS Backend + Redis)
```

## Chạy môi trường phát triển

### Backend (`http://localhost:4000`)

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

### Frontend (`http://localhost:3000`)

```bash
cd frontend
npm install
npm run dev
```

## Tài liệu

- Hệ thống thiết kế UI: [DESIGN.md](./DESIGN.md)
