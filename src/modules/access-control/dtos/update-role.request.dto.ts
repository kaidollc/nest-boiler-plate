import { InputType, Field, PartialType, Int } from '@nestjs/graphql';
import { CreateRoleRequestDto } from './create-role.request.dto';
import { IsInt, IsNotEmpty } from 'class-validator';

@InputType()
export class UpdateRoleRequestDto extends PartialType(CreateRoleRequestDto) {
  @IsNotEmpty()
  @IsInt()
  @Field(() => Int)
  id!: number;
}
