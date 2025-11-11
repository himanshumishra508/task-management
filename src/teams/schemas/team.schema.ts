import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type TeamDocument = HydratedDocument<Team>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class Team {
  @Prop({ required: true, unique: true, trim: true, maxlength: 256 })
  name: string;

  @Prop({ required: false, trim: true, maxlength: 1024 })
  description?: string;
}

export const TeamSchema = SchemaFactory.createForClass(Team);
