import { IsMongoId } from 'class-validator';

export class AssignTeamMemberDto {
  @IsMongoId()
  teamId: string;
}
