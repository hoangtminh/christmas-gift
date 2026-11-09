import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { StorageModule } from '../storage/storage.module';
import { MultiplayerGateway } from './multiplayer.gateway';
import { MultiplayerService } from './multiplayer.service';
import { MultiplayerController } from './multiplayer.controller';
import { getJwtSecret } from '../auth/jwt-secrets';

@Module({
  imports: [
    StorageModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: getJwtSecret(),
        signOptions: { expiresIn: '30m' },
      }),
    }),
  ],
  controllers: [MultiplayerController],
  providers: [MultiplayerGateway, MultiplayerService],
  exports: [MultiplayerService],
})
export class MultiplayerModule {}

