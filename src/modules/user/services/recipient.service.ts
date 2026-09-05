// import { HttpException, Inject, Injectable } from '@nestjs/common';
// import { CreateRecipientRequestDto, CreateUserResponseDto } from '../dtos';
// import { RecipientRepository } from '../repositories';
// import { User, UserProfile, UserRole } from '../../../database/models';
// import { CreateOptions } from 'sequelize';
// import { DefaultRolesEnum, UserCreatedByEnum, UserStatusEnum } from 'src/core';
// import { AuthService } from '../../auth/services/auth.service';
// import { OtpTokenService } from 'src/modules/auth/services/otp-token.service';
// import { USER } from 'src/database/constants';

// @Injectable()
// export class RecipientService {
//   constructor(
//     private readonly recipientRepo: RecipientRepository,
//     private readonly authService: AuthService,
//     private readonly otpTokenService: OtpTokenService,
//     @Inject(USER)
//     private userEntityRepo: User,
//   ) {}

//   async registerRecipient(
//     input: CreateRecipientRequestDto,
//   ): Promise<CreateUserResponseDto> {
//     if (await this.recipientRepo.findRecipientByUsername(input.username)) {
//       throw new Error(`Username '${input.username}' already taken`);
//     }
//     if (await this.recipientRepo.findRecipient({ email: input.email })) {
//       throw new Error(`Email '${input.email}' already exist`);
//     }
//     const selfRegister = Boolean(input.password?.length);
//     const plainTextPassword = selfRegister
//       ? input.password!
//       : this.authService.generatePlainTextPassword({
//           passwordLength: 10,
//           includeLowercase: true,
//           includeUppercase: true,
//           includeNumbers: true,
//           includeSymbols: true,
//         });
//     const encryptedPassword =
//       await this.authService.generatePasswordHash(plainTextPassword);
//     const recipientData = {
//       ...input,
//       password: encryptedPassword,
//       createdByType: selfRegister
//         ? UserCreatedByEnum.self
//         : UserCreatedByEnum.user,
//       status: UserStatusEnum.passwordReset,
//       UserRoleMappings: [
//         {
//           roleId: DefaultRolesEnum.Recipient,
//         },
//       ],
//       Profile: {
//         firstName: input.firstName,
//         lastName: input.lastName,
//         phone: input.phone,
//         address: input.address,
//         //TODO: work on profile picture part
//         //   profilePicture?: input.pro;
//       },
//     };

//     const transaction = await this.userEntityRepo.sequelize.transaction();
//     const createConfig: CreateOptions = {
//       include: [
//         {
//           model: UserRole,
//           as: 'UserRoleMappings',
//         },
//         {
//           model: UserProfile,
//           as: 'Profile',
//         },
//       ],
//       transaction,
//     };
//     try {
//       const recipient = await this.recipientRepo.createRecipient(
//         recipientData as any,
//         createConfig,
//       );

//       if (!recipient.id) {
//         throw new Error(`Oops!!!, Something went wrong, User not registered.`);
//       }

//       // generate OTP
//       // EMAIL by default for now (30th July 2025)
//       await this.otpTokenService.generateAndSaveOtpEntry(
//         recipient.id,
//         'email',
//         transaction,
//       );
//       await transaction.commit();

//       //send otp email/sms
//       // TODO: in future take user input. but that will need sms/whatsapp api

//       return <CreateUserResponseDto>{
//         ...recipient.toJSON(), // Includes all employee fields and the new userId
//         ...(!selfRegister && { oneTimePassword: plainTextPassword }), // Only return for initial creation if truly needed
//       };
//     } catch (error) {
//       await transaction?.rollback(); // Rollback on any error
//       if (error instanceof HttpException) {
//         throw error; // Re-throw custom HttpExceptions
//       }
//       // Log the error for debugging
//       console.error(`Error onboarding recipient:`, error);
//       throw new Error(
//         `Failed to onboard recipient: ${error || 'An unknown error occurred.'}`,
//       );
//     }
//   }
// }
