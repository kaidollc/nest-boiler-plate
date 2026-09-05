import { InputType, Field, PartialType, Int } from '@nestjs/graphql';
import { IsInt, IsOptional } from 'class-validator';
import { CreateLocationRequestDto } from './create-location.request.dto';

@InputType()
export class UpdateLocationRequestDto extends PartialType(CreateLocationRequestDto) {
  @Field(() => Int)
  @IsInt()
  locationId: number;

  @Field(() => Int, { nullable: true })
  @IsOptional()
  @IsInt()
  defaultBankId?: number;
}
