import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { AuthGuard } from '@nestjs/passport';
import { Captions } from 'src/core';

@Injectable()
export class ForgotPasswordGuard extends AuthGuard(
  Captions.authentication.forgotPassword,
) {
  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    /* eslint-disable @typescript-eslint/no-unsafe-member-access */
    return ctx.getContext().req as Request;
  }
}
