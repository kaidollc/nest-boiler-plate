import { Injectable } from '@nestjs/common';
import * as bcryptjs from 'bcryptjs';

@Injectable()
export class PasswordService {
  constructor() {}

  generatePlainTextPassword(options: {
    passwordLength: number;
    includeLowercase: boolean;
    includeUppercase: boolean;
    includeNumbers: boolean;
    includeSymbols: boolean;
  }) {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';

    let characters = '';
    let password = '';

    if (options.includeLowercase) characters += lowercase;
    if (options.includeUppercase) characters += uppercase;
    if (options.includeNumbers) characters += numbers;
    if (options.includeSymbols) characters += symbols;

    if (characters.length === 0) return 'Please select at least one type.';

    for (let i = 0; i < options.passwordLength; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      password += characters[randomIndex];
    }

    return password;
  }
  async comparePassword(enteredPassword: string, dbPassword: string) {
    const match = await bcryptjs.compare(enteredPassword, dbPassword);
    return match;
  }
  async generatePasswordHash(plainTextPassword: string) {
    const saltRounds = 10; // Number of hashing rounds (higher = more secure)
    return bcryptjs.hash(plainTextPassword, saltRounds);
  }
}
