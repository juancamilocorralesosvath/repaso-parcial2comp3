// src/rounds/rounds.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Round } from './entities/round.entity';

@Injectable()
export class RoundsService {
  constructor(
    @InjectRepository(Round)
    private readonly roundRepository: Repository<Round>,
  ) {}

  /**
   * Encuentra todas las rondas.
   * Es útil para ver el historial de una partida.
   */
  findAll(): Promise<Round[]> {
    return this.roundRepository.find({ relations: ['session', 'moves'] });
  }

  /**
   * Encuentra una ronda específica por su ID.
   * Útil para inspeccionar los detalles de una ronda en particular.
   */
  async findOne(id: number): Promise<Round> {
    const round = await this.roundRepository.findOne({
      where: { id },
      relations: ['session', 'moves', 'moves.player'], // Traemos toda la info anidada
    });

    if (!round) {
      throw new NotFoundException(`Round with ID #${id} not found`);
    }
    return round;
  }

  // No implementamos create, update o remove aquí porque
  // son manejados por SessionsService y MovesService para
  // mantener la integridad de la lógica del juego.
}
