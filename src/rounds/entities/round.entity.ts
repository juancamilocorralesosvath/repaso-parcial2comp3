// src/rounds/entities/round.entity.ts

import { Session } from '../../sessions/entities/session.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Move } from '../../moves/entities/move.entity';

@Entity({ name: 'rounds' })
export class Round {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  round_number: number;

  @Column({ type: 'varchar', length: 50, nullable: true }) // Puede ser nulo hasta que se resuelva
  result: string; // Ej: 'player1_wins', 'player2_wins', 'draw'

  // --- Relaciones ---

  // Muchas rondas pertenecen a una sesión
  @ManyToOne(() => Session, (session) => session.rounds, { nullable: false })
  @JoinColumn({ name: 'session_id' }) // Especifica la columna de la clave foránea
  session: Session;

  // Una ronda tiene (usualmente 2) movimientos
  @OneToMany(() => Move, (move) => move.round)
  moves: Move[];
}