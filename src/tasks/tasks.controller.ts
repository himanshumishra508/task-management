import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  create(@Body() dto: CreateTaskDto) {
    return this.tasksService.create(dto);
  }

  @Get()
  findAll() {
    return this.tasksService.findAll();
  }

  @Get('team/:teamId')
  findByTeam(@Param('teamId', ParseObjectIdPipe) teamId: string) {
    return this.tasksService.findByTeam(teamId);
  }

  @Get('member/:memberId')
  findByTeamMember(@Param('memberId', ParseObjectIdPipe) memberId: string) {
    return this.tasksService.findByTeamMember(memberId);
  }

  @Get(':taskId')
  findOne(@Param('taskId', ParseObjectIdPipe) taskId: string) {
    return this.tasksService.findOneOrFail(taskId);
  }

  @Patch(':taskId')
  update(
    @Param('taskId', ParseObjectIdPipe) taskId: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.update(taskId, dto);
  }

  @Delete(':taskId')
  remove(@Param('taskId', ParseObjectIdPipe) taskId: string) {
    return this.tasksService.remove(taskId);
  }
}
