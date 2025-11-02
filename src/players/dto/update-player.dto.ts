import { PartialType } from '@nestjs/mapped-types';
import { CreatePlayerDto } from './create-player.dto';

// eslint-disable-next-line @typescript-eslint/no-unsafe-call
export class UpdatePlayerDto extends PartialType(CreatePlayerDto) {}
