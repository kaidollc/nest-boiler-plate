// import { InputType, Field } from '@nestjs/graphql';
// import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

// @InputType()
// export class CreateRecipientRequestDto {
//   @Field()
//   @IsNotEmpty()
//   @IsString()
//   username: string;

//   @Field(() => String, { nullable: true })
//   @IsOptional()
//   @IsString()
//   password?: string;

//   @Field({ nullable: true })
//   @IsNotEmpty()
//   @IsEmail()
//   email: string;

//   @Field()
//   @IsNotEmpty()
//   @IsString()
//   firstName: string;

//   @Field({ nullable: true })
//   @IsOptional()
//   @IsString()
//   lastName?: string;

//   @Field({ nullable: true })
//   @IsOptional()
//   @IsString()
//   phone?: string;

//   @Field({ nullable: true })
//   @IsOptional()
//   @IsString()
//   address?: string;

//   // TODO: workout recipient profile picture
//   //   @Field({ nullable: true })
//   //   @IsOptional()
//   //   @IsString()
//   //   profilePicture?: string;
// }
