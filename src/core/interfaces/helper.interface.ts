export class IObject {
  [key: string]: any;
}

export class IUserId {
  userId: number;
  id: number;
}
export class Pagination {
  top: number;
  skip: number;
  filter: string;
  order: any;
  orderBy?: string;
  orderType?: string;
  include: string;
}
export class IUser {
  createdBy?: number;
  updatedBy?: number;
  deletedBy?: number;
  createdOn?: Date;
  updatedOn?: Date;
  deletedOn?: Date;
}


export interface IParseQuery{
  where: IObject;
  order: any;
  limit?: number;
  offset?: number;
  include?: any;
  subQuery?: boolean;
}