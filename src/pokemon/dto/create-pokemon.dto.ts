import { IsInt, IsPositive, IsString, Min, MinLength } from 'class-validator';

import { Optional } from '@nestjs/common';

export class CreatePokemonDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @Optional()
  type?: string;

  @IsString()
  @Optional()
  description?: string;

  @IsInt()
  @IsPositive()
  @Min(1)
  no: number;
}
