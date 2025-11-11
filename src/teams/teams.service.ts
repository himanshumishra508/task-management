import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Team, TeamDocument } from './schemas/team.schema';
import { TeamMember, TeamMemberDocument } from './schemas/team-member.schema';
import { CreateTeamDto } from './dto/create-team.dto';
import { AddTeamMemberDto } from './dto/add-team-member.dto';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { AssignTeamMemberDto } from './dto/assign-team-member.dto';

@Injectable()
export class TeamsService {
  constructor(
    @InjectModel(Team.name)
    private readonly teamModel: Model<TeamDocument>,
    @InjectModel(TeamMember.name)
    private readonly teamMemberModel: Model<TeamMemberDocument>,
  ) {}

  async create(createTeamDto: CreateTeamDto): Promise<TeamDocument> {
    const existingTeam = await this.teamModel
      .findOne({ name: createTeamDto.name })
      .exec();

    if (existingTeam) {
      throw new ConflictException(
        `A team with the name ${createTeamDto.name} already exists. Please choose a different name.`,
      );
    }

    const team = new this.teamModel({
      name: createTeamDto.name,
      description: createTeamDto.description,
    });
    await team.save();

    return team;
  }

  async findAll(): Promise<TeamDocument[]> {
    return this.teamModel.find().exec();
  }

  async findOne(teamId: string): Promise<TeamDocument> {
    const team = await this.teamModel.findById(teamId).exec();
    if (!team) {
      throw new NotFoundException(`Team with id ${teamId} was not found.`);
    }
    return team;
  }

  async listMembers(teamId: string): Promise<TeamMemberDocument[]> {
    await this.assertTeamExists(teamId);

    return this.teamMemberModel.find({ team_id: teamId }).exec();
  }

  async createTeamMember(
    createMemberDto: CreateTeamMemberDto,
  ): Promise<TeamMemberDocument> {
    const existingMember = await this.teamMemberModel
      .findOne({ email: createMemberDto.email.toLowerCase() })
      .exec();

    if (existingMember) {
      throw new ConflictException(
        `A team member with email ${createMemberDto.email} already exists.`,
      );
    }

    const memberData: any = {
      name: createMemberDto.name,
      email: createMemberDto.email.toLowerCase(),
      role: createMemberDto.role,
    };

    if (createMemberDto.teamId) {
      await this.assertTeamExists(createMemberDto.teamId);
      memberData.team_id = new Types.ObjectId(createMemberDto.teamId);
    } else {
      memberData.team_id = null;
    }

    const member = new this.teamMemberModel(memberData);
    await member.save();

    return member;
  }

  async assignTeamMemberToTeam(
    memberId: string,
    assignDto: AssignTeamMemberDto,
  ): Promise<TeamMemberDocument> {
    const member = await this.teamMemberModel.findById(memberId).exec();
    if (!member) {
      throw new NotFoundException(
        `Team member with id ${memberId} was not found.`,
      );
    }

    await this.assertTeamExists(assignDto.teamId);

    if (member.team_id) {
      throw new BadRequestException(
        `Team member is already assigned to a team. Remove them from the current team first.`,
      );
    }

    // Check if another member with same email exists in this team
    const existingMember = await this.teamMemberModel
      .findOne({ team_id: assignDto.teamId, email: member.email })
      .exec();

    if (existingMember) {
      throw new BadRequestException(
        `A team member with email ${member.email} already exists in this team.`,
      );
    }

    member.team_id = new Types.ObjectId(assignDto.teamId);
    await member.save();

    return member;
  }

  async addMember(
    teamId: string,
    addMemberDto: AddTeamMemberDto,
  ): Promise<TeamMemberDocument> {
    await this.assertTeamExists(teamId);

    const existingMember = await this.teamMemberModel
      .findOne({ email: addMemberDto.email.toLowerCase() })
      .exec();

    if (existingMember) {
      throw new ConflictException(
        `A team member with email ${addMemberDto.email} already exists.`,
      );
    }

    const member = new this.teamMemberModel({
      ...addMemberDto,
      email: addMemberDto.email.toLowerCase(),
      team_id: new Types.ObjectId(teamId),
    });

    await member.save();

    return member;
  }

  private async assertTeamExists(teamId: string): Promise<void> {
    const exists = await this.teamModel.exists({ _id: teamId });
    if (!exists) {
      throw new NotFoundException(`Team with id ${teamId} was not found.`);
    }
  }
}
