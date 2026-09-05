import { Injectable, NestMiddleware } from '@nestjs/common';
import graphqlUploadExpress from 'graphql-upload/graphqlUploadExpress.mjs';

@Injectable()
export class GraphQLUploadMiddleware implements NestMiddleware {
  use(req: any, res: any, next: () => void) {
    return graphqlUploadExpress({
      maxFileSize: 10 * 1024 * 1024, // 10MB
      maxFiles: 10,
    })(req, res, next);
  }
}
