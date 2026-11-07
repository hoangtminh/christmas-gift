import { Controller, Get, Post, Delete, Param, Body, UseGuards, Req } from '@nestjs/common';
import { WishesService } from './wishes.service';
import { CreateWishDto } from './wishes.dto';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../auth/jwt.strategy';

@Controller('api')
export class WishesController {
  constructor(private readonly wishesService: WishesService) {}

  @Get('trees/:treeId/wishes')
  async getWishes(@Param('treeId') treeId: string) {
    return this.wishesService.getWishesByTree(treeId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Post('trees/:treeId/wishes')
  async createWish(@Param('treeId') treeId: string, @Body() dto: CreateWishDto, @Req() req: any) {
    const userId = req.user?.id;
    const clientIp = req.ip || req.headers?.['x-forwarded-for'] || 'unknown';
    return this.wishesService.createWish(treeId, dto, userId, String(clientIp));
  }

  @UseGuards(JwtAuthGuard)
  @Delete('trees/:treeId/wishes/:wishId')
  async deleteWish(
    @Param('treeId') treeId: string,
    @Param('wishId') wishId: string,
    @Req() req: any,
  ) {
    return this.wishesService.deleteWish(treeId, wishId, req.user.id);
  }

  @Post('wishes/:id/like')
  async likeWish(@Param('id') id: string) {
    return this.wishesService.likeWish(id);
  }
}

