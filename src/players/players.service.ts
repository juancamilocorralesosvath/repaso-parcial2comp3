// src/players/players.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePlayerDto } from './dto/create-player.dto';
import { UpdatePlayerDto } from './dto/update-player.dto';
import { Player } from './entities/player.entity';

@Injectable()
export class PlayersService {
  // Inyectamos el repositorio de la entidad Player para interactuar con la DB
  constructor(
    @InjectRepository(Player)
    private readonly playerRepository: Repository<Player>,
  ) {}

  // Crea un nuevo jugador
  create(createPlayerDto: CreatePlayerDto): Promise<Player> {
    const player = this.playerRepository.create(createPlayerDto);
    return this.playerRepository.save(player);
  }

  // Encuentra todos los jugadores
  findAll(): Promise<Player[]> {
    return this.playerRepository.find();
  }

  // Encuentra un jugador por su ID
  async findOne(id: number): Promise<Player> {
    const player = await this.playerRepository.findOneBy({ id });
    if (!player) {
      throw new NotFoundException(`Player with ID #${id} not found`);
    }
    return player;
  }

  // Actualiza un jugador por su ID
  async update(id: number, updatePlayerDto: UpdatePlayerDto): Promise<Player> {
    // 'preload' crea una nueva entidad basada en el objeto pasado.
    // Primero busca si existe una entidad con ese ID y si es así, reemplaza los valores.
    const player = await this.playerRepository.preload({
      id: id,
      ...updatePlayerDto,
    });
    if (!player) {
      throw new NotFoundException(`Player with ID #${id} not found`);
    }
    return this.playerRepository.save(player);
  }

  // Elimina un jugador por su ID
  async remove(id: number): Promise<void> {
    const result = await this.playerRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Player with ID #${id} not found`);
    }
  }
}
