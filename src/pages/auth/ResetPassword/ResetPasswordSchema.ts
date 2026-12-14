import { InputValidationRules } from '../../../utils/validation';
import type { IFields } from '../../../utils/validation';

export const ResetPasswordFormSchema: IFields = {
  email: {
    title: 'email',
    rule: InputValidationRules.EmailRequired,
    defaultValue: '',
    placeHolder: 'Enter your email address',
    label: 'Email Address',
    isRequired: true,
  },
  code: {
    title: 'code',
    rule: InputValidationRules.VerificationCodeRequired,
    defaultValue: '',
    placeHolder: 'Enter 6-digit code',
    label: 'Verification Code',
    isRequired: true,
  },
  newPassword: {
    title: 'newPassword',
    rule: InputValidationRules.NewPasswordRequired,
    defaultValue: '',
    placeHolder: '8+ characters with A–Z, a–z, 0–9 and a symbol',
    label: 'New Password',
    isRequired: true,
  },
  confirmPassword: {
    title: 'confirmPassword',
    rule: InputValidationRules.RetypePasswordMatched,
    defaultValue: '',
    placeHolder: 'Confirm your new password',
    label: 'Confirm Password',
    isRequired: true,
  },
};
