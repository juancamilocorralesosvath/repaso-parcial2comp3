/* eslint-disable @typescript-eslint/no-unsafe-call */
// src/moves/dto/create-move.dto.ts
import { IsEnum, IsInt, IsPositive } from 'class-validator';

// Usamos un Enum para restringir los tipos de movimiento a valores válidos.
export enum MoveType {
  ATAQUE = 'Ataque',
  DEFENSA = 'Defensa',
  ESPECIAL = 'Especial',
}

export class CreateMoveDto {
  @IsInt()
  @IsPositive()
  player_id: number;

  @IsInt()
  @IsPositive()
  round_id: number;

  @IsEnum(MoveType)
  move_type: MoveType;
}
