import { InputValidationRules } from '../../../utils/validation';
import type { IFields } from '../../../utils/validation';
import { CompanyMemberSignupSchema } from '../CompanyMemberSignup/CompanyMemberSignupSchema';

export const WorkerSignupSchema: IFields = {
  ...CompanyMemberSignupSchema,
  initials: {
    title: 'initials',
    rule: InputValidationRules.StringNotRequired,
    defaultValue: '',
    placeHolder: 'e.g., JD',
    label: 'Initials (Optional)',
    isRequired: false,
  },
  telephone: {
    title: 'telephone',
    rule: InputValidationRules.StringNotRequired,
    defaultValue: '',
    placeHolder: 'e.g., 123-456-7890',
    label: 'Telephone (Optional)',
    isRequired: false,
  },
  mobile: {
    title: 'mobile',
    rule: InputValidationRules.StringNotRequired,
    defaultValue: '',
    placeHolder: 'e.g., 987-654-3210',
    label: 'Mobile (Optional)',
    isRequired: false,
  },
};
