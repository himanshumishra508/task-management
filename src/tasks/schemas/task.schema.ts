import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { TaskStatus } from 'src/tasks/task-status.enum';
import { Team } from 'src/teams/schemas/team.schema';
import { TeamMember } from 'src/teams/schemas/team-member.schema';

export type TaskDocument = HydratedDocument<Task>;

@Schema({ timestamps: true, versionKey: false })
export class Task {
  @Prop({ required: true, trim: true, maxlength: 256 })
  summary: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({
    type: Date,
    required: false,
  })
  dueDate?: Date;

  @Prop({
    type: String,
    enum: TaskStatus,
    required: true,
    default: TaskStatus.TODO,
  })
  status: TaskStatus;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: TeamMember.name,
    required: false,
  })
  assignee?: Types.ObjectId;

  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Team.name,
    required: false,
  })
  team?: Types.ObjectId;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
