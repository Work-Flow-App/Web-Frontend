import { InputValidationRules, type IFields } from '../../../utils/validation';

export const ResetCredentialsFormSchema: IFields = {
  newPassword: {
    title: 'newPassword',
    rule: InputValidationRules.PasswordRequired,
    defaultValue: '',
    placeHolder: '8+ characters with A–Z, a–z, 0–9 and a symbol',
    label: 'New Password',
    isRequired: true,
  },
  newUsername: {
    title: 'newUsername',
    rule: InputValidationRules.NewUsernameNotRequired,
    defaultValue: '',
    placeHolder: 'Leave blank to keep current',
    label: 'New Username (optional)',
    isRequired: false,
  },
};

export interface ResetCredentialsFormData {
  newPassword: string;
  newUsername: string;
}
