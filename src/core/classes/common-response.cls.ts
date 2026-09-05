export class ClsCommonResponse {
  isSuccess: boolean;
  message: string;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  data: any;

  constructor(
    _data: any,
    _message: string = 'success',
    _isSuccess: boolean = true,
  ) {
    return <ClsCommonResponse>{
      isSuccess: _isSuccess,
      message: _message,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      data: _data,
    };
  }
}
