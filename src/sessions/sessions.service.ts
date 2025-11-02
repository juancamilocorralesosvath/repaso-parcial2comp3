// src/sessions/sessions.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Player } from '../players/entities/player.entity';
import { Round } from '../rounds/entities/round.entity';
import { CreateSessionDto } from './dto/create-session.dto';
import { Session } from './entities/session.entity';

@Injectable()
export class SessionsService {
  constructor(
    @InjectRepository(Session)
    private readonly sessionRepository: Repository<Session>,
    @InjectRepository(Player) // Necesitamos verificar que los jugadores existan
    private readonly playerRepository: Repository<Player>,
    @InjectRepository(Round) // Necesitamos crear la primera ronda
    private readonly roundRepository: Repository<Round>,
  ) {}

  async create(createSessionDto: CreateSessionDto): Promise<Session> {
    const { player1_id, player2_id, max_rounds } = createSessionDto;

    // 1. Verificar que ambos jugadores existen
    const player1 = await this.playerRepository.findOneBy({ id: player1_id });
    const player2 = await this.playerRepository.findOneBy({ id: player2_id });

    if (!player1 || !player2) {
      throw new NotFoundException('One or both players not found');
    }

    // 2. Crear la entidad de la sesión
    const newSession = this.sessionRepository.create({
      player1: player1,
      player2: player2,
      max_rounds: max_rounds,
      status: 'ongoing', // El estado inicial siempre es 'en curso'
    });

    // 3. Guardar la sesión en la base de datos
    const savedSession = await this.sessionRepository.save(newSession);

    // 4. Crear la primera ronda para esta sesión
    const firstRound = this.roundRepository.create({
      session: savedSession,
      round_number: 1,
    });
    await this.roundRepository.save(firstRound);

    return savedSession;
  }

  // Encuentra todas las sesiones
  findAll(): Promise<Session[]> {
    // Usamos 'relations' para que TypeORM traiga también la información de los jugadores
    return this.sessionRepository.find({ relations: ['player1', 'player2'] });
  }

  // Encuentra una sesión por ID
  async findOne(id: number): Promise<Session> {
    const session = await this.sessionRepository.findOne({
      where: { id },
      relations: ['player1', 'player2', 'rounds'], // Traemos toda la info relacionada
    });
    if (!session) {
      throw new NotFoundException(`Session with ID #${id} not found`);
    }
    return session;
  }

  // Por ahora, no implementaremos update y remove para sessions, ya que no es el foco del examen.
}
