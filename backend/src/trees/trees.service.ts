import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { Tree } from '../entities/tree.entity';
import { SupabaseService } from '../storage/supabase.service';
import { CreateTreeDto, UpdateTreeDto } from './trees.dto';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class TreesService implements OnModuleInit {
  private readonly logger = new Logger(TreesService.name);

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly storageService: SupabaseService,
  ) {}

  async onModuleInit() {
    try {
      await this.ensureCommunityTree();
    } catch (error) {
      this.logger.warn(
        `Skipped community tree warm-up at startup: ${(error as Error)?.message || error}`,
      );
    }
  }

  /**
   * Lọc bỏ các trường nhạy cảm (passwordHash, refreshTokenHash, email, access_code) trước khi trả về API công khai
   */
  private sanitizePublicTree(tree: any): Tree {
    if (!tree) return tree;
    const clone = { ...tree };
    delete clone.access_code;
    delete clone.accessCode;

    if (clone.user && typeof clone.user === 'object') {
      clone.user = {
        id: clone.user.id,
        username: clone.user.username,
        displayName: clone.user.displayName || clone.user.display_name || clone.user.username,
        avatarUrl: clone.user.avatarUrl || clone.user.avatar_url || null,
      };
    }

    if (Array.isArray(clone.wishes)) {
      clone.wishes = clone.wishes.map((w: any) => (w?.isAnonymous ? { ...w, userId: null } : w));
    }

    return clone;
  }

  private persistInitialMultiplayerSettings(treeId: string, dto: CreateTreeDto | UpdateTreeDto) {
    if (
      dto.privacyMode === undefined &&
      dto.isPrivate === undefined &&
      dto.accessCode === undefined &&
      dto.maxPlayers === undefined
    ) {
      return;
    }
    try {
      const dataDir = path.resolve(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const storeFilePath = path.join(dataDir, 'multiplayer_store.json');
      let store: any = { treeSettings: {}, consents: {}, decorations: {} };
      if (fs.existsSync(storeFilePath)) {
        store = JSON.parse(fs.readFileSync(storeFilePath, 'utf-8'));
      }
      if (!store.treeSettings) store.treeSettings = {};
      const cur = store.treeSettings[treeId] || {};

      if (dto.privacyMode !== undefined) {
        cur.privacyMode = dto.privacyMode;
        cur.isPrivate = dto.privacyMode === 'approval_required';
      } else if (dto.isPrivate !== undefined) {
        cur.isPrivate = Boolean(dto.isPrivate);
        cur.privacyMode = dto.isPrivate ? 'approval_required' : 'open';
      }
      if (dto.accessCode !== undefined && dto.accessCode.trim()) {
        cur.accessCode = dto.accessCode.trim().toUpperCase();
      }
      if (dto.maxPlayers !== undefined) {
        cur.maxPlayers = Math.max(2, Math.min(50, Math.trunc(dto.maxPlayers)));
      }
      store.treeSettings[treeId] = cur;
      fs.writeFileSync(storeFilePath, JSON.stringify(store, null, 2), 'utf-8');
    } catch (e: any) {
      this.logger.warn(`Could not persist multiplayer settings for tree ${treeId}: ${e.message}`);
    }
  }

  private async attachWishesToTree(tree: Tree): Promise<Tree> {
    const { data: wishes, error } = await this.supabaseService.wishes
      .select('*')
      .eq('treeId', tree.id)
      .order('createdAt', { ascending: false })
      .limit(200);

    if (error) {
      this.logger.error(`Error fetching wishes for tree ${tree.id}: ${error.message}`);
    }

    tree.wishes = (wishes || []).map((w: any) => (w?.isAnonymous ? { ...w, userId: null } : w));
    return this.sanitizePublicTree(tree);
  }

  async ensureCommunityTree(): Promise<Tree> {
    const { data: existing } = await this.supabaseService.trees
      .select('*')
      .eq('slug', 'community')
      .maybeSingle();

    if (existing) {
      return this.attachWishesToTree(existing);
    }

    const { data: tree, error } = await this.supabaseService.trees
      .insert({
        title: 'Cây Thông Giáng Sinh Cộng Đồng',
        slug: 'community',
        treeStyle: 'glb-decorated-snow',
        starColor: '#FFD700',
        lightColor: '#EF4444',
        musicTrack: 'jingle-bells',
        userId: null,
      })
      .select()
      .single();

    if (error || !tree) {
      this.logger.error(`Failed to ensure community tree on Supabase: ${error?.message}`);
      throw new BadRequestException('Không thể khởi tạo Cây cộng đồng: ' + (error?.message || ''));
    }

    try {
      await this.storageService.ensureUserTreeFolder('community', 'community', tree.title);
    } catch {}

    return this.attachWishesToTree(tree);
  }

  async getAllTrees(): Promise<Tree[]> {
    const { data: trees, error } = await this.supabaseService.trees
      .select('*')
      .order('createdAt', { ascending: false })
      .limit(20);

    if (error) {
      this.logger.error(`Error fetching all trees: ${error.message}`);
      return [];
    }
    return (trees || []).map((t) => this.sanitizePublicTree(t));
  }

  async getCommunityTree(): Promise<Tree> {
    return this.ensureCommunityTree();
  }

  async getTreeBySlug(slug: string): Promise<Tree> {
    const cleanSlug = slug.toLowerCase().trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanSlug);

    let query = this.supabaseService.trees.select('*, user:users(*)');
    if (isUuid) {
      query = query.or(`slug.eq.${cleanSlug},id.eq.${cleanSlug}`);
    } else {
      query = query.eq('slug', cleanSlug);
    }

    let { data: tree } = await query.maybeSingle();

    if (!tree) {
      // Kiểm tra nếu slug tương ứng với username của một user
      const { data: user } = await this.supabaseService.users
        .select('*, trees:trees(*)')
        .eq('username', cleanSlug)
        .maybeSingle();

      if (user) {
        let userTree = user.trees && user.trees.length > 0 ? user.trees[0] : null;
        if (!userTree) {
          // Khởi tạo ngay cây mặc định cho user (giới hạn tối đa 30 ký tự)
          const rawTitle = `Cây của ${user.displayName || user.username || 'Bạn'}`;
          const defaultTitle = rawTitle.length > 30 ? rawTitle.slice(0, 30) : rawTitle;

          const { data: createdTree, error } = await this.supabaseService.trees
            .insert({
              userId: user.id,
              title: defaultTitle,
              slug: user.username.length > 30 ? user.username.slice(0, 30) : user.username,
              treeStyle: 'glb-decorated-snow',
              starColor: '#FFD700',
              lightColor: '#EF4444',
              musicTrack: 'jingle-bells',
            })
            .select('*, user:users(*)')
            .single();

          if (!error && createdTree) {
            userTree = createdTree;
            try {
              await this.storageService.ensureUserTreeFolder(user.username, userTree.slug, userTree.title);
            } catch {}
          }
        }
        tree = userTree;
      }
    }

    if (!tree) {
      throw new NotFoundException(`Không tìm thấy cây thông với đường dẫn: ${slug}`);
    }

    return this.attachWishesToTree(tree);
  }

  async getTreeById(id: string): Promise<Tree> {
    const { data: tree, error } = await this.supabaseService.trees
      .select('*, user:users(*)')
      .eq('id', id)
      .maybeSingle();

    if (error || !tree) {
      throw new NotFoundException('Không tìm thấy cây thông');
    }

    return this.attachWishesToTree(tree);
  }

  async getUserTrees(userId: string): Promise<Tree[]> {
    const { data: trees, error } = await this.supabaseService.trees
      .select('*')
      .eq('userId', userId)
      .order('createdAt', { ascending: false });

    if (error) {
      this.logger.error(`Error fetching user trees for ${userId}: ${error.message}`);
      return [];
    }
    return trees || [];
  }

  async createTree(userId: string, dto: CreateTreeDto): Promise<Tree> {
    const cleanSlug = dto.slug.toLowerCase().trim();
    const { data: existing } = await this.supabaseService.trees
      .select('id')
      .eq('slug', cleanSlug)
      .maybeSingle();

    if (existing) {
      throw new ConflictException(`Đường dẫn "${cleanSlug}" đã có người sử dụng. Vui lòng chọn tên khác!`);
    }

    const { data: user } = await this.supabaseService.users
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    const ownerFolder = user?.username || user?.id || userId;

    const { data: savedTree, error } = await this.supabaseService.trees
      .insert({
        userId,
        title: dto.title,
        slug: cleanSlug,
        treeStyle: dto.treeStyle || 'glb-decorated-snow',
        starColor: dto.starColor || '#FFD700',
        lightColor: dto.lightColor || '#EF4444',
        musicTrack: dto.musicTrack || 'jingle-bells',
      })
      .select()
      .single();

    if (error || !savedTree) {
      throw new BadRequestException('Không thể tạo cây thông trên Supabase: ' + (error?.message || ''));
    }

    // Đồng bộ cấu hình riêng tư (privacyMode, isPrivate, accessCode, maxPlayers) ngay khi tạo cây
    this.persistInitialMultiplayerSettings(savedTree.id, dto);

    // Initialize user folder for this tree in Supabase Storage
    try {
      await this.storageService.ensureUserTreeFolder(ownerFolder, cleanSlug, savedTree.title);
    } catch {}

    return this.sanitizePublicTree(savedTree);
  }

  async updateTree(id: string, userId: string, dto: UpdateTreeDto): Promise<Tree> {
    const tree = await this.getTreeById(id);

    if (tree.userId !== userId) {
      throw new ForbiddenException('Bạn không có quyền chỉnh sửa cây thông này');
    }

    // Chỉ gửi các cột cơ bản lên bảng trees để tránh lỗi PGRST204 nếu các cột multiplayer được lưu ở store/snake_case
    const dbUpdates: Record<string, any> = {};
    if (dto.title !== undefined) dbUpdates.title = dto.title;
    if (dto.treeStyle !== undefined) dbUpdates.treeStyle = dto.treeStyle;
    if (dto.starColor !== undefined) dbUpdates.starColor = dto.starColor;
    if (dto.lightColor !== undefined) dbUpdates.lightColor = dto.lightColor;
    if (dto.musicTrack !== undefined) dbUpdates.musicTrack = dto.musicTrack;

    this.persistInitialMultiplayerSettings(id, dto);

    if (Object.keys(dbUpdates).length === 0) {
      return this.sanitizePublicTree(tree);
    }

    const { data: updated, error } = await this.supabaseService.trees
      .update(dbUpdates)
      .eq('id', id)
      .select('*, user:users(*)')
      .single();

    if (error || !updated) {
      throw new BadRequestException('Không thể cập nhật cây thông: ' + (error?.message || ''));
    }

    return this.sanitizePublicTree(updated);
  }
}
