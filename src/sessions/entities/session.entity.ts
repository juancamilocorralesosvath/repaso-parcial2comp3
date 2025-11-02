// src/sessions/entities/session.entity.ts

import { Player } from '../../players/entities/player.entity';
import { Round } from '../../rounds/entities/round.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'sessions' })
export class Session {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50 })
  status: string; // Ej: 'ongoing', 'finished'

  @Column({ type: 'integer' })
  max_rounds: number;

  // --- Relaciones ---

  // Relación con el Jugador 1
  @ManyToOne(() => Player, (player) => player.sessionsAsPlayer1, {
    nullable: false,
  })
  @JoinColumn({ name: 'player1_id' }) // Especifica la columna de la clave foránea
  player1: Player;

  // Relación con el Jugador 2
  @ManyToOne(() => Player, (player) => player.sessionsAsPlayer2, {
    nullable: false,
  })
  @JoinColumn({ name: 'player2_id' }) // Especifica la columna de la clave foránea
  player2: Player;

  // Una sesión tiene muchas rondas
  @OneToMany(() => Round, (round) => round.session)
  rounds: Round[];
}
