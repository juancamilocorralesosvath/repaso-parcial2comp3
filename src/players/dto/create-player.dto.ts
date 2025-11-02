/* eslint-disable @typescript-eslint/no-unsafe-call */
// src/players/dto/create-player.dto.ts
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreatePlayerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @Min(100) // Un jugador debe empezar con al menos 100 HP
  health_points: number;
}
