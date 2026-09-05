import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ClsCommonResponse } from '../classes';

@Injectable()
export class TransformResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    // Only intercept HTTP requests
    if (context.getType() !== 'http') {
      return next.handle(); // skip GraphQL & WebSocket
    }
    return next.handle().pipe(
      map((data) => {
        return new ClsCommonResponse(data);
      }),
    );
  }
}
