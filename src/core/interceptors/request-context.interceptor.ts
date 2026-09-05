import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  Scope,
} from '@nestjs/common';
import { Observable } from 'rxjs';
// import { RequestContextService } from '../request-context/request-context.service';
import { GqlExecutionContext } from '@nestjs/graphql';
import { IToken } from '../interfaces/token.interface';
import { AsyncLocalStorage } from 'async_hooks';

@Injectable({ scope: Scope.REQUEST }) // Make it request-scoped
export class RequestContextService {
  // @typescript-eslint/no-unsafe-assignment
  private static als = new AsyncLocalStorage<IToken>();

  /**
   * Runs the given function in a new AsyncLocalStorage context.
   * This is typically called once per request.
   */
  static run<T>(context: IToken, fn: () => T): T {
    return this.als.run(context, fn);
  }

  /**
   * Retrieves the current request context.
   */
  static getContext(): IToken | undefined {
    return this.als.getStore();
  }

  /**
   * Fetches userId from store.
   */
  static getUserId(): number | undefined {
    return this.als.getStore()?.userId;
  }

  /**
   * Fetches UserName from store.
   */
  static getUserName(): string | undefined {
    return this.als.getStore()?.username;
  }

  /**
   * Fetches roleIds from store.
   */
  static getRoleIds(): number[] | undefined {
    return this.als.getStore()?.roleIds;
  }

  /**
   * Fetches purpose from store.
   */
  static getPurpose(): string | undefined {
    return this.als.getStore()?.purpose;
  }
}

@Injectable()
export class RequestContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = GqlExecutionContext.create(context);
    let req;
    if (ctx.getType() === 'http') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      req = context.switchToHttp().getRequest(); // For HTTP/REST
    } else {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment
      req = ctx.getContext().req; // For GraphQL
    }
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
    const authenticatedUser: IToken = req?.user; // Assuming `req.user` contains the authenticated user

    // Run the rest of the request handling within this context
    return RequestContextService.run({ ...authenticatedUser }, () =>
      next.handle(),
    );
  }
}
