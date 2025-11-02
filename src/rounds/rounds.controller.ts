// src/rounds/rounds.controller.ts

import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { RoundsService } from './rounds.service';

@Controller('rounds') // Ruta base: /rounds
export class RoundsController {
  constructor(private readonly roundsService: RoundsService) {}

  @Get()
  findAll() {
    return this.roundsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.roundsService.findOne(id);
  }
}
