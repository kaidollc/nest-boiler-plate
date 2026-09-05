// import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
// import { User } from 'src/database/models';
// import { SetMetadata, UseGuards } from '@nestjs/common';
// import { JwtAuthGuard, RolesGuard } from 'src/modules/auth/guards';
// import { UserTypeEnum } from 'src/core';
// import { UserService } from '../services';

// @Resolver(() => Employee)
// @SetMetadata('roles', [UserTypeEnum.Admin])
// @UseGuards(JwtAuthGuard, RolesGuard)
// export class EmployeeUserRelationsResolver {
//   constructor(private userService: UserService) {}

//   @ResolveField(() => User)
//   async User(@Parent() employee: Employee) {
//     return this.userService.findUserById(employee.userId!);
//   }

//   @ResolveField(() => User)
//   async CreatedByUser(@Parent() employee) {
//     // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
//     return this.userService.findUserById(employee['createdBy']);
//   }

// @ResolveField(() => EmployeeFinancial)
// async EmployeeFinancial(@Parent() employee: Employee) {
//   return this.employeeFinancialService.findByEmployeeId(employee.id);
// }
// }
