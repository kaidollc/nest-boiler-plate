export class Captions {
  static workingEnvironment = {
    development: 'development',
    staging: 'staging',
    production: 'production',
    isProduction: () =>
      process.env.NODE_ENV === Captions.workingEnvironment.production,
    isDevelopment: () =>
      process.env.NODE_ENV === Captions.workingEnvironment.development,
    getWorkingEnvironment: () => process.env.NODE_ENV,
  };

  static errorMessages = {
    onlyAvailableInDevelopmentMode: 'Available only in development',
  };

  static authentication = {
    forceChangePassword: 'password-reset',
    otpVerification: 'otp-verification',
    forgotPassword: 'forgot-password',
  };
}
