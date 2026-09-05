export class EnvironmentHelper {
  static implementOTP(): boolean {
    return process.env.implementOTP === 'true';
  }
  static implementAccountLockOnFailedAttempts(): boolean {
    return process.env.implementAccountLockOnFailedAttempts === 'true';
  }
}
