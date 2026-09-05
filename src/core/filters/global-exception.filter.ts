import { Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { GqlArgumentsHost } from '@nestjs/graphql';

@Catch(HttpException)
export class GlobalExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const gqlHost = GqlArgumentsHost.create(host);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unused-vars
    const ctx = gqlHost.getContext();
    // Retrieve status code safely
    const statusCode = exception.getStatus();
    const errorResponse = exception.getResponse();

    let message: string = '';

    // If error response is an object, extract message
    if (typeof errorResponse === 'object' && errorResponse !== null) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      if (typeof (errorResponse as any)?.message === 'object')
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access
        message = (errorResponse as any)?.message?.join('\n');
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      else message = (errorResponse as any)?.message;
    } else if (typeof errorResponse === 'string') {
      if (errorResponse.includes('already enrolled'))
        message = 'This CNIC is already registered in the system.';
      else message = errorResponse;
    }

    console.log('Processed Error:', { message, statusCode });

    throw new HttpException(message, statusCode);
  }
}
