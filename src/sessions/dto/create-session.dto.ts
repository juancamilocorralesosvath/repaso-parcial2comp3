/* eslint-disable @typescript-eslint/no-unsafe-call */
// src/sessions/dto/create-session.dto.ts
import { IsInt, IsPositive, Min } from 'class-validator';

export class CreateSessionDto {
  @IsInt()
  @IsPositive()
  player1_id: number;

  @IsInt()
  @IsPositive()
  player2_id: number;

  @IsInt()
  @Min(1)
  max_rounds: number;
}
