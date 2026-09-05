import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AccountTypeDto {
  @Field()
  title: string;

  @Field()
  subtitle: string;

  @Field()
  icon: string;

  @Field(() => Int)
  roleId: number;
}