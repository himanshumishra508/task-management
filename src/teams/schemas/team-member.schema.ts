import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { Team } from './team.schema';

export type TeamMemberDocument = HydratedDocument<TeamMember>;

@Schema({
  timestamps: true,
  versionKey: false,
})
export class TeamMember {
  @Prop({ required: true, trim: true, maxlength: 256 })
  name: string;

  @Prop({ required: true, trim: true, lowercase: true })
  email: string;

  @Prop({ required: true, trim: true, maxlength: 128 })
  role: string;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Team.name,
    required: false,
    default: null,
    index: true,
  })
  team_id: Types.ObjectId | null;
}

export const TeamMemberSchema = SchemaFactory.createForClass(TeamMember);

// Email must be unique globally
TeamMemberSchema.index({ email: 1 }, { unique: true });
