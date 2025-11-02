/* eslint-disable @typescript-eslint/no-unsafe-enum-comparison */
// src/moves/moves.service.ts
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from '../players/entities/player.entity';
import { Round } from '../rounds/entities/round.entity';
import { Session } from '../sessions/entities/session.entity';
import { CreateMoveDto, MoveType } from './dto/create-move.dto';
import { Move } from './entities/move.entity';

@Injectable()
export class MovesService {
  constructor(
    @InjectRepository(Move)
    private readonly moveRepository: Repository<Move>,
    @InjectRepository(Round)
    private readonly roundRepository: Repository<Round>,
    @InjectRepository(Player)
    private readonly playerRepository: Repository<Player>,
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
  ) {}

  async create(createMoveDto: CreateMoveDto): Promise<Move> {
    const { player_id, round_id, move_type } = createMoveDto;

    // --- Validación Inicial ---
    const round = await this.roundRepository.findOne({
      where: { id: round_id },
      relations: ['session'], // Cargamos la sesión para futuras validaciones
    });
    const player = await this.playerRepository.findOneBy({ id: player_id });

    if (!round)
      throw new NotFoundException(`Round with ID #${round_id} not found`);
    if (!player)
      throw new NotFoundException(`Player with ID #${player_id} not found`);
    if (round.result)
      throw new BadRequestException(
        `Round #${round_id} has already been resolved`,
      );

    // --- REGLA 1: Cada jugador solo puede registrar un movimiento por ronda. ---
    const existingMove = await this.moveRepository.findOne({
      where: { round: { id: round_id }, player: { id: player_id } },
    });
    if (existingMove) {
      throw new ConflictException(
        `Player #${player_id} has already made a move in round #${round_id}`,
      );
    }

    // --- REGLA 2: No se permite repetir el mismo movimiento de manera consecutiva. ---
    if (round.round_number > 1) {
      const previousRound = await this.roundRepository.findOne({
        where: {
          session: { id: round.session.id },
          round_number: round.round_number - 1,
        },
      });
      if (previousRound) {
        const previousMove = await this.moveRepository.findOne({
          where: {
            round: { id: previousRound.id },
            player: { id: player_id },
          },
        });
        if (previousMove && previousMove.move_type === move_type) {
          throw new BadRequestException(
            `Player #${player_id} cannot repeat the same move consecutively`,
          );
        }
      }
    }

    // Si todas las validaciones pasan, guardamos el movimiento
    const newMove = this.moveRepository.create({
      player,
      round,
      move_type,
    });
    const savedMove = await this.moveRepository.save(newMove);

    // --- REGLA 3: Una ronda se resuelve únicamente cuando ambos jugadores han registrado su movimiento. ---
    const movesInRound = await this.moveRepository.count({
      where: { round: { id: round_id } },
    });

    if (movesInRound === 2) {
      await this.resolveRound(round);
    }

    return savedMove;
  }

  private async resolveRound(round: Round): Promise<void> {
    const moves = await this.moveRepository.find({
      where: { round: { id: round.id } },
      relations: ['player'],
    });

    const move1 = moves[0];
    const move2 = moves[1];

    let roundResult = 'draw'; // Empate por defecto
    let winner: Player | null = null;
    let loser: Player | null = null;
    let damage = 0;

    // --- REGLA 4: Lógica de combate ---
    if (
      move1.move_type === MoveType.ATAQUE &&
      move2.move_type === MoveType.DEFENSA
    ) {
      winner = move1.player;
      loser = move2.player;
      damage = 10;
    } else if (
      move1.move_type === MoveType.DEFENSA &&
      move2.move_type === MoveType.ATAQUE
    ) {
      winner = move2.player;
      loser = move1.player;
      damage = 10;
    } else if (
      move1.move_type === MoveType.DEFENSA &&
      move2.move_type === MoveType.ESPECIAL
    ) {
      // Nadie pierde HP, el resultado es 'draw'
    } else if (
      move1.move_type === MoveType.ESPECIAL &&
      move2.move_type === MoveType.DEFENSA
    ) {
      // Nadie pierde HP, el resultado es 'draw'
    } else if (
      move1.move_type === MoveType.ESPECIAL &&
      move2.move_type === MoveType.ATAQUE
    ) {
      winner = move1.player;
      loser = move2.player;
      damage = 20;
    } else if (
      move1.move_type === MoveType.ATAQUE &&
      move2.move_type === MoveType.ESPECIAL
    ) {
      winner = move2.player;
      loser = move1.player;
      damage = 20;
    }

    // Aplicar daño y actualizar resultado si no es un empate
    if (winner && loser) {
      roundResult = `player_${winner.id}_wins`;
      loser.health_points -= damage;
      if (loser.health_points < 0) loser.health_points = 0; // Evitar HP negativo
      await this.playerRepository.save(loser);
    }

    round.result = roundResult;
    await this.roundRepository.save(round);

    // --- Lógica de fin de juego y creación de nueva ronda ---
    const session = await this.sessionRepository.findOne({
      where: { id: round.session.id },
      relations: ['player1', 'player2'],
    });

    // Añadimos esta comprobación para manejar el caso nulo y para satisfacer a TypeScript.
    if (!session) {
      // Este es un estado irrecuperable que indica un problema de datos.
      // Si una ronda existe, su sesión DEBE existir.
      throw new Error(
        `Data integrity error: Session not found for Round #${round.id}`,
      );
    }
    // A partir de aquí, TypeScript sabe que 'session' es de tipo 'Session', no 'Session | null'.
    // --- FIN DE LA CORRECCIÓN ---

    const isGameOver =
      session.player1.health_points <= 0 ||
      session.player2.health_points <= 0 ||
      round.round_number >= session.max_rounds;

    if (isGameOver) {
      session.status = 'finished';
      await this.sessionRepository.save(session); // Ahora esto es seguro
    } else {
      const nextRound = this.roundRepository.create({
        session: session, // Y esto también es seguro
        round_number: round.round_number + 1,
      });
      await this.roundRepository.save(nextRound);
    }
  }
}
