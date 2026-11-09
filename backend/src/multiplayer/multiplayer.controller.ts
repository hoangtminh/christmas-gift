import { Controller, Get, Patch, Param, Body, UseGuards, Request, ForbiddenException, NotFoundException } from '@nestjs/common';
import { IsOptional, IsString, MaxLength, IsBoolean, IsIn, IsInt, Min, Max } from 'class-validator';
import { MultiplayerService } from './multiplayer.service';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../auth/jwt.strategy';

export class UpdateDecoratorPermissionsDto {
  @IsOptional()
  @IsString()
  @MaxLength(64)
  targetUserId?: string;

  @IsOptional()
  @IsBoolean()
  allowed?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  unbanUserId?: string;
}

export class UpdateMultiplayerSettingsDto {
  @IsOptional()
  @IsString()
  @IsIn(['open', 'approval_required'])
  privacyMode?: 'open' | 'approval_required';

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(24)
  accessCode?: string;

  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(50)
  maxPlayers?: number;

  @IsOptional()
  @IsBoolean()
  snowballModeEnabled?: boolean;
}

@Controller('api/multiplayer')
export class MultiplayerController {
  constructor(private readonly multiplayerService: MultiplayerService) {}

  /**
   * Lấy thông tin truy cập của cây (mã cây, chế độ riêng tư, host)
   */
  @Get('tree/:id/access-meta')
  @UseGuards(OptionalJwtAuthGuard)
  async getTreeAccessMeta(@Param('id') treeId: string, @Request() req: any) {
    const meta = await this.multiplayerService.getTreeMeta(treeId);
    if (!meta) {
      throw new NotFoundException('Không tìm thấy cây thông');
    }

    const currentUserId = req.user?.id;
    const isHost = Boolean(currentUserId && currentUserId === meta.userId);
    const canDecorate = isHost || Boolean(currentUserId && meta.decoratorUserIds.includes(currentUserId));

    return {
      treeId: meta.id,
      title: meta.title,
      slug: meta.slug,
      isHost,
      canDecorate,
      isPrivate: meta.isPrivate,
      privacyMode: meta.privacyMode,
      maxPlayers: meta.maxPlayers,
      snowballModeEnabled: meta.snowballModeEnabled,
      decoratorUserIds: isHost ? meta.decoratorUserIds : undefined,
      bannedUserIds: isHost ? meta.bannedUserIds : undefined,
      // Chỉ trả về accessCode nếu user là Host hoặc nếu cây là Community
      accessCode: isHost || meta.slug === 'community' ? meta.accessCode : undefined,
      requiresAccessCode: meta.slug !== 'community',
    };
  }

  @Get('tree/:id/decorations')
  async getTreeDecorations(@Param('id') treeId: string) {
    const meta = await this.multiplayerService.getTreeMeta(treeId);
    if (!meta) {
      throw new NotFoundException('Không tìm thấy cây thông');
    }
    return this.multiplayerService.getDecorations(meta.id);
  }

  /**
   * Cập nhật quyền trang trí cho bạn bè (Chỉ Host mới có quyền)
   */
  @Patch('tree/:id/permissions')
  @UseGuards(JwtAuthGuard)
  async updateDecoratorPermissions(
    @Param('id') treeId: string,
    @Request() req: any,
    @Body() body: UpdateDecoratorPermissionsDto,
  ) {
    const meta = await this.multiplayerService.getTreeMeta(treeId);
    if (!meta) {
      throw new NotFoundException('Không tìm thấy cây thông');
    }
    if (meta.userId !== req.user.id) {
      throw new ForbiddenException('Bạn không phải chủ sở hữu của cây thông này');
    }

    if (body.unbanUserId) {
      const nextBanned = meta.bannedUserIds.filter((id) => id !== body.unbanUserId);
      this.multiplayerService.updateTreeSettings(meta.id, { bannedUserIds: nextBanned });
    }

    if (body.targetUserId !== undefined) {
      const res = await this.multiplayerService.setDecoratorPermission(
        meta.id,
        req.user.id,
        body.targetUserId,
        Boolean(body.allowed),
      );
      return res;
    }

    const updated = await this.multiplayerService.getTreeMeta(meta.id);
    return {
      success: true,
      decoratorUserIds: updated?.decoratorUserIds || [],
      bannedUserIds: updated?.bannedUserIds || [],
    };
  }

  /**
   * Cập nhật cài đặt quyền riêng tư & chế độ cây (Chỉ Host mới có quyền)
   */
  @Patch('tree/:id/settings')
  @UseGuards(JwtAuthGuard)
  async updateTreeSettings(
    @Param('id') treeId: string,
    @Request() req: any,
    @Body() body: UpdateMultiplayerSettingsDto,
  ) {
    const meta = await this.multiplayerService.getTreeMeta(treeId);
    if (!meta) {
      throw new NotFoundException('Không tìm thấy cây thông');
    }

    if (meta.userId !== req.user.id) {
      throw new ForbiddenException('Bạn không phải chủ sở hữu của cây thông này');
    }

    this.multiplayerService.updateTreeSettings(meta.id, body);
    const updated = await this.multiplayerService.getTreeMeta(meta.id);

    return {
      success: true,
      settings: {
        accessCode: updated?.accessCode,
        isPrivate: updated?.isPrivate,
        privacyMode: updated?.privacyMode,
        maxPlayers: updated?.maxPlayers,
        snowballModeEnabled: updated?.snowballModeEnabled,
      },
    };
  }
}

