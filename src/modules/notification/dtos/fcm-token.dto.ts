import { Field, InputType, Int } from '@nestjs/graphql';
import { BasePaginationRequest } from 'src/modules/gql/base/dto';

@InputType()
export class FcmTokenDto {
  id?: number;
  userId?: number;
  @Field(() => String, { nullable: true })
  fcmToken?: string;
  @Field(() => String, { nullable: true })
  platformType?: string;
  @Field(() => String)
  deviceId?: string;
  @Field(() => String, { nullable: true })
  voipToken?: string;
}

@InputType()
export class DeleteFcmTokenRequestDto {
  userId: number;
  @Field(() => String)
  platformType: string;
  @Field(() => String)
  deviceId: string;
}

@InputType()
export class NotificationFilterRequestDto extends BasePaginationRequest {
  @Field(() => Int, { nullable: true })
  id?: number;
  @Field(() => Int, { nullable: true })
  userId?: number | null;
  @Field({ nullable: true })
  keyword?: string;
  @Field({ nullable: true })
  message?: string;
  @Field(() => Boolean, {
    nullable: true,
    defaultValue: false,
    description: 'Only show notifications that are showable to the user',
  })
  isShowable?: boolean;
  @Field(() => Boolean, {
    nullable: true,
    defaultValue: false,
    description:
      'If true, show all notifications to the user, regardless of the isShowable flag, if false then react a/c to isShowable flag',
  })
  showAll?: boolean;
  @Field({ nullable: true })
  redirectAction?: string;
  @Field({ nullable: true })
  redirectId?: string;
  @Field(() => Boolean, { nullable: true })
  isRead?: boolean;

  @Field(() => String, { nullable: true })
  fromDate?: string;

  @Field(() => String, { nullable: true })
  toDate?: string;
}
