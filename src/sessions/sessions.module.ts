import { Module } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { SessionsController } from './sessions.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Session } from './entities/session.entity';
import { Player } from 'src/players/entities/player.entity';
import { Round } from 'src/rounds/entities/round.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Session, Player, Round])],
  controllers: [SessionsController],
  providers: [SessionsService],
})
export class SessionsModule {}
