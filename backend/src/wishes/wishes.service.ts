import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Wish } from '../entities/wish.entity';
import { SupabaseService } from '../storage/supabase.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateWishDto } from './wishes.dto';

@Injectable()
export class WishesService {
  private readonly logger = new Logger(WishesService.name);
  private wishRateLimits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly supabaseService: SupabaseService,
    private readonly storageService: SupabaseService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private checkWishRateLimit(key: string) {
    const now = Date.now();
    const entry = this.wishRateLimits.get(key);
    if (!entry || now > entry.resetAt) {
      this.wishRateLimits.set(key, { count: 1, resetAt: now + 60_000 });
      return;
    }
    entry.count += 1;
    if (entry.count > 6) {
      throw new HttpException(
        'Bạn gửi thiệp quá nhanh! Vui lòng chờ 1 phút trước khi gửi tiếp.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  async getWishesByTree(treeId: string): Promise<Wish[]> {
    const { data: wishes, error } = await this.supabaseService.wishes
      .select('*')
      .eq('treeId', treeId)
      .order('createdAt', { ascending: false })
      .limit(200);

    if (error) {
      this.logger.error(`Error fetching wishes for tree ${treeId}: ${error.message}`);
      return [];
    }
    return (wishes || []).map((w: any) => (w?.isAnonymous ? { ...w, userId: null } : w));
  }

  async createWish(treeId: string, dto: CreateWishDto, userId?: string, clientIp = 'unknown'): Promise<Wish> {
    this.checkWishRateLimit(userId || clientIp);

    if (typeof dto.message !== 'string' || !dto.message.trim()) {
      throw new BadRequestException('Lời chúc không hợp lệ.');
    }

    const { data: tree } = await this.supabaseService.trees
      .select('*, user:users(*)')
      .eq('id', treeId)
      .maybeSingle();

    if (!tree) {
      throw new NotFoundException('Cây thông không tồn tại');
    }

    let cardImageUrl = dto.cardImageUrl || '';
    let uploadedNewImage = false;
    if (dto.cardImageData) {
      if (!/^data:image\/(png|jpeg|webp);base64,/i.test(dto.cardImageData)) {
        throw new BadRequestException('Định dạng ảnh thiệp không hợp lệ.');
      }
      if (dto.cardImageData.length > 4_500_000) {
        throw new BadRequestException('Dung lượng ảnh thiệp vượt quá giới hạn cho phép.');
      }
      const ownerFolder = tree.user?.username || tree.user?.id || (tree.userId ? tree.userId : 'community');
      const treeSlug = tree.slug || 'default';
      cardImageUrl = await this.storageService.uploadCardImage(dto.cardImageData, {
        ownerFolder,
        treeSlug,
        treeId: tree.id,
      });
      uploadedNewImage = Boolean(cardImageUrl);
    }

    const isAnonymous = dto.isAnonymous ?? false;
    const authorName = isAnonymous ? 'Người giấu mặt' : (dto.author?.trim() || 'Người bạn giáng sinh');

    // Automatic 3D ornament positioning if not provided
    let posX = dto.positionX;
    let posY = dto.positionY;
    let posZ = dto.positionZ;

    if (posX === undefined || posY === undefined || posZ === undefined) {
      const randomY = 1.1 + Math.random() * 3.3; // height from 1.1 to 4.4
      const radiusAtY = (5.1 - randomY) * 0.42; // radius taper
      const angle = Math.random() * Math.PI * 2;
      posX = Math.sin(angle) * (radiusAtY + 0.08);
      posZ = Math.cos(angle) * (radiusAtY + 0.08);
      posY = randomY;
    }

    const { data: savedWish, error } = await this.supabaseService.wishes
      .insert({
        treeId,
        // Không lưu userId vào bản ghi công khai khi người gửi chọn ẩn danh
        userId: isAnonymous ? null : (userId || null),
        author: authorName,
        isAnonymous,
        message: dto.message,
        cardImageUrl,
        theme: dto.theme || 'crimson',
        icon: dto.icon || 'gift',
        positionX: Number(posX.toFixed(3)),
        positionY: Number(posY.toFixed(3)),
        positionZ: Number(posZ.toFixed(3)),
        normalX: dto.normalX !== undefined ? Number(dto.normalX.toFixed(3)) : 0,
        normalY: dto.normalY !== undefined ? Number(dto.normalY.toFixed(3)) : 0,
        normalZ: dto.normalZ !== undefined ? Number(dto.normalZ.toFixed(3)) : 1,
        likes: 0,
      })
      .select()
      .single();

    if (error || !savedWish) {
      if (uploadedNewImage && cardImageUrl) {
        await this.storageService.deleteCardImage(cardImageUrl).catch(() => {});
      }
      this.logger.error(`Failed to insert wish: ${error?.message}`);
      throw new BadRequestException('Không thể lưu thiệp chúc lên Supabase: ' + (error?.message || ''));
    }

    this.logger.log(`Created wish on tree ${tree.slug} by ${authorName}`);

    // Trigger Notification if tree has an owner and the author is not the owner
    if (tree.userId && tree.userId !== userId) {
      await this.notificationsService.createNotification(
        tree.userId,
        tree.id,
        savedWish.id,
        '🎄 Bạn có một lời chúc Giáng sinh mới!',
        `"${authorName}" vừa treo một tấm thiệp lên "${tree.title}". Hãy vào xem ngay nhé!`,
        authorName,
      );
    }

    return savedWish;
  }

  async likeWish(id: string): Promise<{ id: string; likes: number }> {
    const { data: wish } = await this.supabaseService.wishes
      .select('id, likes')
      .eq('id', id)
      .maybeSingle();

    if (!wish) {
      throw new NotFoundException('Không tìm thấy thiệp chúc');
    }

    const newLikes = (wish.likes || 0) + 1;
    const { data: updated, error } = await this.supabaseService.wishes
      .update({ likes: newLikes })
      .eq('id', id)
      .select('id, likes')
      .single();

    if (error || !updated) {
      throw new BadRequestException('Không thể thả tim: ' + (error?.message || ''));
    }

    return { id: updated.id, likes: updated.likes };
  }

  async deleteWish(treeId: string, wishId: string, requestUserId: string): Promise<{ success: boolean }> {
    const { data: tree } = await this.supabaseService.trees
      .select('id, userId')
      .eq('id', treeId)
      .maybeSingle();

    if (!tree) {
      throw new NotFoundException('Không tìm thấy cây thông');
    }
    if (tree.userId !== requestUserId) {
      throw new ForbiddenException('Chỉ chủ sở hữu cây mới có quyền xóa thiệp trên cây này');
    }

    const { data: existingWish } = await this.supabaseService.wishes
      .select('id, cardImageUrl')
      .eq('id', wishId)
      .eq('treeId', treeId)
      .maybeSingle();

    const { error } = await this.supabaseService.wishes
      .delete()
      .eq('id', wishId)
      .eq('treeId', treeId);

    if (error) {
      throw new BadRequestException('Không thể xóa thiệp: ' + error.message);
    }

    if (existingWish?.cardImageUrl) {
      await this.storageService.deleteCardImage(existingWish.cardImageUrl).catch(() => {});
    }

    return { success: true };
  }
}
