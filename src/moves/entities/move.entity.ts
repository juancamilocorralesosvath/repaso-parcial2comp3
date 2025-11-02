// src/moves/entities/move.entity.ts

import { Player } from '../../players/entities/player.entity';
import { Round } from '../../rounds/entities/round.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'moves' })
export class Move {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 }) // 'Ataque', 'Defensa', 'Especial'
  move_type: string;

  // TypeORM llenará esta columna automáticamente con la fecha y hora de creación.
  @CreateDateColumn()
  created_at: Date;

  // --- Relaciones ---

  // Muchos movimientos pertenecen a un jugador
  @ManyToOne(() => Player, (player) => player.moves, { nullable: false })
  @JoinColumn({ name: 'player_id' })
  player: Player;

  // Muchos movimientos pertenecen a una ronda
  @ManyToOne(() => Round, (round) => round.moves, { nullable: false })
  @JoinColumn({ name: 'round_id' })
  round: Round;
}
