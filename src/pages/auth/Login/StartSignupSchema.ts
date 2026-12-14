import { InputValidationRules, type IFields } from '../../../utils/validation';

/** The login page's "I'm new here" tab, which passes its values on to the sign-up page */
export const StartSignupFormSchema: IFields = {
  name: {
    title: 'name',
    rule: InputValidationRules.StringRequiredWithMessage('Add your name so we know what to call you.'),
    defaultValue: '',
    placeHolder: 'Sam Taylor',
    label: 'Your name',
    isRequired: true,
  },
  userName: {
    title: 'userName',
    rule: InputValidationRules.StringRequiredWithMessage('Add your email or mobile number.'),
    defaultValue: '',
    placeHolder: 'sam@taylorplumbing.com',
    label: 'Email or mobile number',
    isRequired: true,
  },
  password: {
    title: 'password',
    rule: InputValidationRules.PasswordRequiredWithMessage('Make a password to keep your account safe.'),
    defaultValue: '',
    placeHolder: '8+ characters with A–Z, a–z, 0–9 and a symbol',
    label: 'Create a password',
    isRequired: true,
  },
};

export interface StartSignupFormData {
  name: string;
  userName: string;
  password: string;
}
