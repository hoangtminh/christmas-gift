# 🎄 Christmas Gift (`WishfulTree`)

Nền tảng cây thông Giáng Sinh 3D tương tác, studio viết thiệp chúc Tết/Noel và sân chơi 3D multiplayer trực tuyến.

## Cấu trúc dự án

```text
christmas-gift/
├── frontend/                   # Next.js 14 (App Router), Three.js / React Three Fiber, Tailwind CSS
├── backend/                    # NestJS 10 REST API, Socket.IO multiplayer gateway, SSE notifications
├── docs/                       # Tài liệu kiến trúc, hướng dẫn, kế hoạch và rà soát bảo mật
│   ├── architecture/
│   ├── guides/
│   ├── plans/
│   └── security/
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
- Kiến trúc 3D Multiplayer: [docs/architecture/multiplayer-3d-architecture.md](./docs/architecture/multiplayer-3d-architecture.md)
- Đặc tả thiết kế thiệp & sticker: [docs/guides/card-studio-design-spec.md](./docs/guides/card-studio-design-spec.md)
- Hướng dẫn Playground 3D: [docs/guides/playground-3d-setup.md](./docs/guides/playground-3d-setup.md)
- Thống kê tài sản 3D Playground: [docs/guides/playground-3d-assets.md](./docs/guides/playground-3d-assets.md)
- Danh mục rà soát bảo mật: [docs/security/security-needs-validation.md](./docs/security/security-needs-validation.md)
- Kế hoạch triển khai: [docs/plans/](./docs/plans/)
