import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class BaseDateRangeRequest {
  @Field(() => String)
  fromDate!: string;

  @Field(() => String)
  toDate!: string;
}
