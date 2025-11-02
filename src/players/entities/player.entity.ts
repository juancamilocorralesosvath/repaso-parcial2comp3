// src/players/entities/player.entity.ts

import { Session } from '../../sessions/entities/session.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Move } from '../../moves/entities/move.entity';

@Entity({ name: 'players' }) // Le dice a TypeORM que esta clase es una tabla llamada 'players'
export class Player {
  @PrimaryGeneratedColumn() // Columna de ID autoincremental
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'integer' })
  health_points: number;

  // --- Relaciones ---

  // Un jugador puede ser 'player1' en muchas sesiones.
  @OneToMany(() => Session, (session) => session.player1)
  sessionsAsPlayer1: Session[];

  // Un jugador puede ser 'player2' en muchas sesiones.
  @OneToMany(() => Session, (session) => session.player2)
  sessionsAsPlayer2: Session[];

  // Un jugador puede tener muchos movimientos.
  @OneToMany(() => Move, (move) => move.player)
  moves: Move[];
}