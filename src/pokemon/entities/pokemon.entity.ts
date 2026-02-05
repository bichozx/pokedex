import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

import { Document } from 'mongoose';
import { Optional } from '@nestjs/common';

@Schema()
export class Pokemon extends Document {
  @Prop({ required: true, unique: true, index: true })
  name: string;

  @Prop()
  @Optional()
  type?: string;

  @Prop()
  @Optional()
  description?: string;

  @Prop({ index: true, unique: true })
  no: number;
}

export const PokemonSchema = SchemaFactory.createForClass(Pokemon);
