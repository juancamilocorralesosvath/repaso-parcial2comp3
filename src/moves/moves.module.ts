import { Module } from '@nestjs/common';
import { MovesService } from './moves.service';
import { MovesController } from './moves.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Move } from './entities/move.entity';
import { Round } from 'src/rounds/entities/round.entity';
import { Player } from 'src/players/entities/player.entity';
import { Session } from 'src/sessions/entities/session.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Move, Round, Player, Session])],
  controllers: [MovesController],
  providers: [MovesService],
})
export class MovesModule {}
