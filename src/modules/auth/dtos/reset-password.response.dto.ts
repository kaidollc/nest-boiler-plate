import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ResetPasswordResponseDto {
  @Field()
  userName: string;
  @Field()
  oneTimePassword: string;
}
