import { Controller, Get, Post, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { TreesService } from './trees.service';
import { CreateTreeDto, UpdateTreeDto } from './trees.dto';
import { JwtAuthGuard } from '../auth/jwt.strategy';

@Controller('api/trees')
export class TreesController {
  constructor(private readonly treesService: TreesService) {}

  @Get()
  async getAll() {
    return this.treesService.getAllTrees();
  }

  @Get('community')
  async getCommunity() {
    return this.treesService.getCommunityTree();
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  async getMyTrees(@Req() req: any) {
    return this.treesService.getUserTrees(req.user.id);
  }

  @Get('slug/:slug')
  async getBySlug(@Param('slug') slug: string) {
    return this.treesService.getTreeBySlug(slug);
  }

  @Get(':id')
  async getById(@Param('id') id: string) {
    return this.treesService.getTreeById(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createTree(@Body() dto: CreateTreeDto, @Req() req: any) {
    return this.treesService.createTree(req.user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateTree(@Param('id') id: string, @Body() dto: UpdateTreeDto, @Req() req: any) {
    return this.treesService.updateTree(id, req.user.id, dto);
  }
}

