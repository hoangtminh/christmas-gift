/**
 * CẤU HÌNH DANH MỤC CÁC MÔ HÌNH CÂY THÔNG 3D (TREE CONFIGURATION)
 * Tách riêng tập trung để dễ dàng cấu hình, tùy chỉnh kích thước, độ cao và vị trí tiếp xúc nền tuyết.
 */

export interface TreeConfig {
  id: string;
  name: string;
  desc: string;
  isGlb: boolean;
  modelUrl: string;
  previewUrl?: string;
  tag?: string;
  /**
   * Chiều cao quy chuẩn của mô hình 3D (mét)
   */
  targetHeight: number;
  /**
   * Độ dịch chuyển trục Y (mét):
   * Giá trị âm sẽ hạ thấp cây xuống nền tuyết, giúp loại bỏ khe hở lơ lửng của đế cây.
   */
  yOffset: number;
  /**
   * Vị trí đỉnh sao phát sáng hào quang Bloom (mét)
   */
  bloomHeight?: number;
  /**
   * Độ lệch tâm ngôi sao so với đỉnh chóp cây (mặc định -0.18m)
   */
  starOffsetY?: number;
  /**
   * Đánh dấu mô hình có số lượng đa giác cao (Ultra HD / High-Poly)
   * Kích hoạt cơ chế tối ưu shadow proxy và material batching để đảm bảo 60 FPS mượt mà
   */
  isHighPoly?: boolean;
  /**
   * Bán kính tán cây ở đáy (mét) dùng để tạo shadow proxy tự nhiên
   */
  shadowRadius?: number;
  /**
   * BẬT / TẮT khối bóng đổ proxy (Shadow Proxy Cone) bên dưới tán cây:
   * - false (mặc định khuyên dùng): Nền tuyết 3D đã có sẵn lớp bóng tiếp xúc mịn màng, KHÔNG che mất quà.
   * - true: Kích hoạt khối đổ bóng hình nón nhẹ trên nền tuyết (đã gán depthWrite=false để không che quà).
   */
  enableShadowProxy?: boolean;
  /**
   * BẬT / TẮT đổ bóng Directional Light cho mô hình cây:
   * - false: Tối ưu hoá cho cây Ultra HD đa giác cao (3.2M tam giác)
   * - true: Dành cho các cây low-poly thông thường
   */
  castShadow?: boolean;
  /**
   * Ẩn phần đĩa đế tuyết phụ (Built-in stand/mound) tích hợp sẵn trong file 3D
   * (ví dụ: đĩa đế gỗ và tuyết Sphere_Wood / Sphere.001_Snow của mô hình Ultra HD christmas_tree.glb):
   * - true: Thân cây cắm trực tiếp tự nhiên vào nền tuyết 3D, KHÔNG bị đĩa đế cắt ngang người tuyết hay che đè hộp quà.
   * - false: Giữ nguyên đĩa đế nếu mô hình yêu cầu.
   */
  hideBuiltinStand?: boolean;
}

export const TREE_STYLES_CATALOG: TreeConfig[] = [
  {
    id: 'glb-decorated-snow',
    name: 'Cây Trang Trí Tuyết Phủ 3D (Mặc Định)',
    desc: 'Mô hình trang trí phụ kiện Noel kết hợp tuyết phủ tuyệt đẹp',
    isGlb: true,
    modelUrl: '/models/tree-decorated-snow.glb',
    previewUrl: '/models/previews/glb-decorated-snow.png',
    tag: 'Mặc định',
    targetHeight: 5.1,
    // Hạ thấp đế cây xuống -0.32m để đĩa gỗ và người tuyết tiếp xúc sát phẳng mặt tuyết
    yOffset: -0.32,
    bloomHeight: 4.85,
    starOffsetY: -0.22,
    shadowRadius: 1.35,
    isHighPoly: false,
    enableShadowProxy: false,
    castShadow: true,
  },
  {
    id: 'glb-hd',
    name: 'Cây Noel Gốc Ultra HD (christmas_tree.glb)',
    desc: 'Mô hình siêu nét từ Sketchfab • 3.2M đa giác • Đã tối ưu hóa 60 FPS',
    isGlb: true,
    modelUrl: '/models/christmas_tree.glb',
    previewUrl: '/models/previews/glb-hd.png',
    tag: 'Siêu nét',
    targetHeight: 5.1,
    // Thân cây cắm tự nhiên -0.05m vào nền tuyết khi ẩn đĩa đế
    yOffset: -0.05,
    bloomHeight: 4.51,
    starOffsetY: -0.15,
    shadowRadius: 1.45,
    isHighPoly: true,
    // Ẩn đĩa đế tuyết phụ của tác giả gốc để thân cây cắm tự nhiên vào nền tuyết 3D,
    // không cắt ngang người tuyết và các hộp quà
    hideBuiltinStand: true,
    enableShadowProxy: false,
    castShadow: false,
  },
  {
    id: 'glb-decorated',
    name: 'Cây Noel Trang Trí Lộng Lẫy 3D',
    desc: 'Đầy đủ quả châu, nơ chuông và phụ kiện Noel lộng lẫy',
    isGlb: true,
    modelUrl: '/models/tree-decorated.glb',
    previewUrl: '/models/previews/glb-decorated.png',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.32,
    bloomHeight: 4.85,
    starOffsetY: -0.22,
    shadowRadius: 1.35,
    isHighPoly: false,
  },
  {
    id: 'glb-snow-a',
    name: 'Cây Thông Tuyết Trắng (Dáng A)',
    desc: 'Tán thông rậm phủ lớp tuyết mùa đông trắng muốt',
    isGlb: true,
    modelUrl: '/models/tree-snow-a.glb',
    previewUrl: '/models/previews/glb-snow-a.png',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.08,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.3,
  },
  {
    id: 'glb-snow-b',
    name: 'Cây Thông Tuyết Trắng (Dáng B)',
    desc: 'Dáng thông tuyết thanh thoát uốn lượn tự nhiên',
    isGlb: true,
    modelUrl: '/models/tree-snow-b.glb',
    previewUrl: '/models/previews/glb-snow-b.png',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.08,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.25,
  },
  {
    id: 'glb-snow-c',
    name: 'Cây Thông Tuyết Trắng (Dáng C)',
    desc: 'Kiểu dáng thông kim phủ sương tuyết tinh khôi',
    isGlb: true,
    modelUrl: '/models/tree-snow-c.glb',
    previewUrl: '/models/previews/glb-snow-c.png',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.08,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.2,
  },
  {
    id: 'glb-tree',
    name: 'Cây Thông Tự Nhiên Tinh Gọn 3D',
    desc: 'Mô hình thông xanh mộc mạc nguyên bản nhẹ nhàng',
    isGlb: true,
    modelUrl: '/models/tree.glb',
    previewUrl: '/models/previews/glb-tree.png',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.06,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.2,
  },
  {
    id: 'glb-safayan',
    name: 'Cây Alex Safayan 3D',
    desc: 'Cây Noel ấm áp, ánh sáng lung linh (Alex Safayan)',
    isGlb: true,
    modelUrl: '/models/tree-safayan.glb',
    previewUrl: '/models/previews/glb-safayan.png',
    tag: 'Truyền thống',
    targetHeight: 5.1,
    yOffset: -0.06,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.25,
  },
  {
    id: 'glb-carson',
    name: 'Cây Don Carson 3D',
    desc: 'Cây Noel dáng cổ điển tán lá rậm rạp (Don Carson)',
    isGlb: true,
    modelUrl: '/models/tree-carson.glb',
    previewUrl: '/models/previews/glb-carson.png',
    tag: 'Truyền thống',
    targetHeight: 5.1,
    yOffset: -0.06,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.3,
  },
  {
    id: 'glb-fir',
    name: 'Cây Thông Fir Andrea 3D',
    desc: 'Dáng thông kim cách điệu thanh thoát (Andrea Zvinakis)',
    isGlb: true,
    modelUrl: '/models/tree-fir.glb',
    previewUrl: '/models/previews/glb-fir.png',
    tag: 'Truyền thống',
    targetHeight: 5.1,
    yOffset: -0.06,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.2,
  },
  {
    id: 'blocky-tree-decorated',
    name: 'Cây Thông Blocky Lễ Hội',
    desc: 'Cây thông phong cách Blocky trang trí rực rỡ đầy đủ phụ kiện',
    isGlb: true,
    modelUrl: '/models/blocky-winter/prop_tree_decorated.glb',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.04,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.3,
    castShadow: true,
  },
  {
    id: 'blocky-pine-snow',
    name: 'Cây Thông Tuyết Blocky',
    desc: 'Cây thông phủ tuyết trắng phong cách Blocky ấm áp',
    isGlb: true,
    modelUrl: '/models/blocky-winter/prop_pine_snow_large.glb',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.04,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.3,
    castShadow: true,
  },
  {
    id: 'blocky-tree-small',
    name: 'Cây Thông Blocky Tinh Gọn',
    desc: 'Cây thông Blocky dáng gọn gàng, sắc nét',
    isGlb: true,
    modelUrl: '/models/blocky-winter/prop_tree_small.glb',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.04,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.25,
    castShadow: true,
  },
  {
    id: 'kaykit-tree-decorated',
    name: 'Cây Thông KayKit Đèn Vàng',
    desc: 'Cây thông KayKit Holiday Bits gắn đèn và phụ kiện lung linh',
    isGlb: true,
    modelUrl: '/models/kaykit-holiday/christmas_tree_decorated.gltf',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.04,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.35,
    castShadow: true,
  },
  {
    id: 'kaykit-tree-classic',
    name: 'Cây Thông KayKit Cổ Điển',
    desc: 'Cây thông KayKit dáng cổ điển xanh mướt',
    isGlb: true,
    modelUrl: '/models/kaykit-holiday/christmas_tree.gltf',
    tag: 'Mới',
    targetHeight: 5.1,
    yOffset: -0.04,
    bloomHeight: 4.95,
    starOffsetY: -0.15,
    shadowRadius: 1.3,
    castShadow: true,
  },
];

export const DEFAULT_TREE_CONFIG = TREE_STYLES_CATALOG[0];

/**
 * Tìm kiếm cấu hình cây từ ID, modelUrl hoặc bí danh
 */
export function getTreeConfig(treeStyleOrUrl?: string): TreeConfig {
  if (!treeStyleOrUrl) return DEFAULT_TREE_CONFIG;

  // 1. Khớp chính xác ID
  const byId = TREE_STYLES_CATALOG.find((t) => t.id === treeStyleOrUrl);
  if (byId) return byId;

  // 2. Khớp chính xác URL
  const byUrl = TREE_STYLES_CATALOG.find((t) => t.modelUrl === treeStyleOrUrl);
  if (byUrl) return byUrl;

  // 3. Khớp chuỗi alias (loại bỏ tiền tố 'glb-')
  const clean = treeStyleOrUrl.replace(/^glb-/, '').toLowerCase();
  const byAlias = TREE_STYLES_CATALOG.find(
    (t) => t.id.toLowerCase().includes(clean) || t.modelUrl.toLowerCase().includes(clean),
  );
  if (byAlias) return byAlias;

  // 4. Nếu là custom blob URL hoặc URL an toàn kết thúc bằng đuôi model hợp lệ
  const isSafeRelative = treeStyleOrUrl.startsWith('/') && /\.(glb|gltf)($|\?)/i.test(treeStyleOrUrl);
  const isSafeHttps = treeStyleOrUrl.startsWith('https://') && /\.(glb|gltf)($|\?)/i.test(treeStyleOrUrl);
  const isSafeBlob = treeStyleOrUrl.startsWith('blob:');

  if (isSafeRelative || isSafeHttps || isSafeBlob) {
    return {
      id: 'custom-user-model',
      name: 'Mô hình tùy chỉnh',
      desc: 'Mô hình người dùng tải lên',
      isGlb: true,
      modelUrl: treeStyleOrUrl,
      targetHeight: 5.1,
      yOffset: -0.15,
      bloomHeight: 4.9,
      starOffsetY: -0.18,
      shadowRadius: 1.3,
    };
  }

  return DEFAULT_TREE_CONFIG;
}
