import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { StorageModule } from './storage/storage.module';
import { AuthModule } from './auth/auth.module';
import { TreesModule } from './trees/trees.module';
import { WishesModule } from './wishes/wishes.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MultiplayerModule } from './multiplayer/multiplayer.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    StorageModule,
    AuthModule,
    TreesModule,
    WishesModule,
    NotificationsModule,
    MultiplayerModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
