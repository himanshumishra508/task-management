import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { AddTeamMemberDto } from './dto/add-team-member.dto';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { AssignTeamMemberDto } from './dto/assign-team-member.dto';

@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  create(@Body() dto: CreateTeamDto) {
    return this.teamsService.create(dto);
  }

  @Get()
  findAll() {
    return this.teamsService.findAll();
  }

  @Get(':teamId')
  findOne(@Param('teamId', ParseObjectIdPipe) teamId: string) {
    return this.teamsService.findOne(teamId);
  }

  @Get(':teamId/members')
  listMembers(@Param('teamId', ParseObjectIdPipe) teamId: string) {
    return this.teamsService.listMembers(teamId);
  }

  @Post(':teamId/members')
  addMember(
    @Param('teamId', ParseObjectIdPipe) teamId: string,
    @Body() dto: AddTeamMemberDto,
  ) {
    return this.teamsService.addMember(teamId, dto);
  }

  @Patch(':teamId/members/:memberId')
  assignMemberToTeam(
    @Param('teamId', ParseObjectIdPipe) teamId: string,
    @Param('memberId', ParseObjectIdPipe) memberId: string,
  ) {
    return this.teamsService.assignTeamMemberToTeam(memberId, { teamId });
  }
}

@Controller('team-members')
export class TeamMembersController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  create(@Body() dto: CreateTeamMemberDto) {
    return this.teamsService.createTeamMember(dto);
  }
}
