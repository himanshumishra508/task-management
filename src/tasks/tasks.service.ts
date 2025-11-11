import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task, TaskDocument } from './schemas/task.schema';
import { TaskStatus } from './task-status.enum';
import {
  TeamMember,
  TeamMemberDocument,
} from 'src/teams/schemas/team-member.schema';
import { Team, TeamDocument } from 'src/teams/schemas/team.schema';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name)
    private readonly taskModel: Model<TaskDocument>,
    @InjectModel(TeamMember.name)
    private readonly teamMemberModel: Model<TeamMemberDocument>,
    @InjectModel(Team.name)
    private readonly teamModel: Model<TeamDocument>,
  ) {}

  async create(dto: CreateTaskDto): Promise<TaskDocument> {
    const payload = await this.buildTaskPayload(dto);

    const createdTask = new this.taskModel(payload);
    await createdTask.save();

    return createdTask.populate('assignee');
  }

  async findAll(): Promise<TaskDocument[]> {
    return this.taskModel.find().populate('assignee').exec();
  }

  async findOneOrFail(taskId: string): Promise<TaskDocument> {
    const task = await this.taskModel
      .findById(taskId)
      .populate('assignee')
      .exec();
    if (!task) {
      throw new NotFoundException(`Task with id ${taskId} was not found.`);
    }
    return task;
  }

  async update(taskId: string, dto: UpdateTaskDto): Promise<TaskDocument> {
    const existingTask = await this.taskModel.findById(taskId).exec();
    if (!existingTask) {
      throw new NotFoundException(`Task with id ${taskId} was not found.`);
    }

    if (dto.summary !== undefined) {
      existingTask.summary = dto.summary;
    }

    if (dto.description !== undefined) {
      existingTask.description = dto.description;
    }

    if (dto.dueDate !== undefined) {
      existingTask.dueDate = dto.dueDate ?? undefined;
    }

    if (dto.status !== undefined) {
      existingTask.status = dto.status;
    }

    if (dto.assigneeId !== undefined) {
      if (dto.assigneeId === null) {
        existingTask.assignee = undefined;
        existingTask.team = undefined;
      } else {
        const assignee = await this.findTeamMemberOrFail(dto.assigneeId);
        existingTask.assignee = assignee._id;
        existingTask.team = assignee.team_id ?? undefined;
      }
    }

    await existingTask.save();

    return existingTask.populate('assignee');
  }

  async remove(taskId: string): Promise<void> {
    const result = await this.taskModel.deleteOne({ _id: taskId }).exec();
    if (!result.deletedCount) {
      throw new NotFoundException(`Task with id ${taskId} was not found.`);
    }
  }

  async findByTeam(teamId: string): Promise<TaskDocument[]> {
    const teamExists = await this.teamModel.exists({ _id: teamId });
    if (!teamExists) {
      throw new NotFoundException(`Team with id ${teamId} was not found.`);
    }

    return this.taskModel.find({ team: teamId }).populate('assignee').exec();
  }

  async findByTeamMember(memberId: string): Promise<TaskDocument[]> {
    const memberExists = await this.teamMemberModel.exists({ _id: memberId });
    if (!memberExists) {
      throw new NotFoundException(
        `Team member with id ${memberId} was not found.`,
      );
    }

    return this.taskModel
      .find({ assignee: memberId })
      .populate('assignee')
      .exec();
  }

  private async buildTaskPayload(
    dto: CreateTaskDto,
  ): Promise<Partial<Task> & { status: TaskStatus }> {
    const payload: Partial<Task> & { status: TaskStatus } = {
      summary: dto.summary,
      description: dto.description,
      status: dto.status ?? TaskStatus.TODO,
    };

    if (dto.dueDate) {
      payload.dueDate = dto.dueDate;
    }

    if (dto.assigneeId) {
      const assignee = await this.findTeamMemberOrFail(dto.assigneeId);
      payload.assignee = assignee._id;
      payload.team = assignee.team_id ?? undefined;
    }

    return payload;
  }

  private async findTeamMemberOrFail(
    memberId: string,
  ): Promise<TeamMemberDocument> {
    const assignee = await this.teamMemberModel.findById(memberId).exec();
    if (!assignee) {
      throw new BadRequestException(
        `Team member with id ${memberId} does not exist.`,
      );
    }
    return assignee;
  }
}
