import { Field, Int, InputType } from '@nestjs/graphql';
import { Max, Min } from 'class-validator';

@InputType()
export class BasePaginationRequest {
  constructor(
    skip = 0,
    take = 10,
    sortByColumn = 'createdAt',
    sortOrder: 'ASC' | 'DESC' = 'DESC',
  ) {
    this.skip = skip;
    this.take = take;
    this.sortByColumn = sortByColumn;
    this.sortOrder = sortOrder;
  }
  @Field(() => Int)
  @Min(0)
  skip: number;

  @Field(() => Int)
  @Min(1)
  @Max(1000)
  take: number;

  @Field(() => String, { nullable: true })
  sortByColumn: string;

  @Field(() => String, { nullable: true })
  sortOrder: 'ASC' | 'DESC';
}
