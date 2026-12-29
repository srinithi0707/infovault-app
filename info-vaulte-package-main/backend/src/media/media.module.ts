import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../prisma/prisma.module';
import { StorageModule } from '../storage/storage.module';
import { MediaController } from './media.controller';

@Module({
  imports: [PrismaModule, StorageModule, JwtModule.register({})],
  controllers: [MediaController],
})
export class MediaModule {}
