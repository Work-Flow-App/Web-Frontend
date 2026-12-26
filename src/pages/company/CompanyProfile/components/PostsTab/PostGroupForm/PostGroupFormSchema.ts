import { InputValidationRules } from '../../../../../../utils/validation';
import type { SchemaFieldDefinition } from '../../SchemaField';

export const PostGroupFormSchema: Record<string, SchemaFieldDefinition> = {
  name: {
    title: 'name',
    rule: InputValidationRules.StringRequired,
    defaultValue: '',
    placeHolder: 'Boilers',
    label: 'Name',
    isRequired: true,
  },
  description: {
    title: 'description',
    rule: InputValidationRules.String,
    defaultValue: '',
    placeHolder: 'What belongs here? You can leave this empty',
    label: 'Description',
    isRequired: false,
  },
};
