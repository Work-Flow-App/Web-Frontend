import { object, string, number, date, ref, mixed, boolean, array, ValidationError } from 'yup';
import type { TestContext, AnySchema } from 'yup';

type ObjectShape = Record<string, AnySchema>;

export const generateFormValidationSchema = (schema: Record<string, AnySchema>) => {
  return object(schema).required();
};

const checkUserEmail = (value?: string) => {
  if (value) {
    const emailValidateRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    const isValid = value.match(emailValidateRegex);

    if (isValid) {
      return true;
    }
  }

  return false;
};

const checkEmailList = (value: string, { createError }: TestContext) => {
  if (value) {
    const emailValidateRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const emails = value.split(',');
    let isValid: boolean | RegExpMatchArray | null = false;

    if (emails.length > 0) {
      for (let index = 0; index < emails.length; index++) {
        const isEmail = emails[index].match(emailValidateRegex);
        isValid = isEmail;
        if (!isEmail) {
          break;
        }
      }
    }

    if (isValid) {
      return true;
    }
    return createError({
      message: `Invalid Email List.`,
    });
  }
  return false;
};

// One rule for every form that sets a password, so a password accepted on one form is
// never refused on another. The backend only checks the length.
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_REQUIRED_CHARACTERS = [/[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z0-9\s]/];

const checkPassword = (value: string | undefined, { createError }: TestContext) => {
  // An empty value is left to required(), so it shows one message, not two
  if (!value) return true;
  const isValid =
    value.length >= PASSWORD_MIN_LENGTH && PASSWORD_REQUIRED_CHARACTERS.every((pattern) => pattern.test(value));
  return (
    isValid ||
    createError({
      message: 'Use at least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol.',
    })
  );
};

// Login matches the username exactly, so one with a space could sign up but never log in.
// 3–20 is the backend's limit.
const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,20}$/;

const checkNewUsername = (value: string | undefined, { createError }: TestContext) => {
  if (!value) return true;
  return (
    USERNAME_PATTERN.test(value) ||
    createError({ message: 'Use 3–20 letters, numbers, dots, underscores or hyphens, with no spaces.' })
  );
};

// Blank keeps the current username; surrounding spaces are trimmed before saving
const checkOptionalNewUsername = (value: string | null | undefined, context: TestContext) =>
  !value?.trim() || checkNewUsername(value.trim(), context);

const passwordValidationWithMessage = (requiredMessage: string) => {
  return string().required(requiredMessage).test(checkPassword);
};

const checkDropDownField = (fieldName?: string, fullText?: boolean) => {
  let errorMessage = 'Required!';
  if (fullText && fieldName) {
    errorMessage = fieldName;
  } else if (fieldName) {
    errorMessage = `${fieldName} is required.`;
  }
  return object().required(errorMessage);
};

const checkStringRequired = (fieldName: string) => {
  return string().required(`${fieldName} is required.`);
};

const stringValidationWithMessage = (fieldName: string) => {
  return string().required(`${fieldName}`);
};

const emailValidationWithMessage = (fieldName: string) => {
  return string().email(`${fieldName}`);
};

const dependencyValidation = (fieldName: string, defaultValue?: number) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0] && selectedValue[0].value !== defaultValue?.toString()) {
      return InputValidationRules.DropDownRequired();
    }
    return object().notRequired();
  });
};

const dependencyTextFieldValidationWithArray = (fieldName: string, childSchema: ObjectShape) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0] && selectedValue[0].value !== '0') {
      return InputValidationRules.ObjectArrayValidation(childSchema);
    }
    return InputValidationRules.ObjectArrayValidation({});
  });
};

const dependencyValidationOfArrayWithIsSelectedFilter = (childSchema: ObjectShape) => {
  return array()
    .of(
      object().shape({
        ...childSchema,
        isSelected: boolean().required('isSelected is required'),
      })
    )
    .test('at-least-one-selected', 'At least one item must be selected', (value) => {
      if (!Array.isArray(value)) return false;
      return value.some((item) => item.isSelected === true);
    })
    .test('validate-selected-items', function (value) {
      if (!Array.isArray(value)) return true;

      const errors: ValidationError[] = [];

      value.forEach((item, index) => {
        if (item.isSelected) {
          try {
            object().shape(childSchema).validateSync(item, { abortEarly: false });
          } catch (err) {
            if (err instanceof ValidationError) {
              // Convert each inner error to a new ValidationError with the correct path
              err.inner.forEach((validationError) => {
                const error = new ValidationError(
                  validationError.message,
                  item,
                  `${this.path}[${index}].${validationError.path}`,
                  'validation'
                );
                errors.push(error);
              });
            }
          }
        }
      });

      if (errors.length > 0) {
        // Create a new aggregate error containing all individual errors
        const combinedError = new ValidationError(errors);
        combinedError.value = value;
        throw combinedError;
      }

      return true;
    });
};

const dependencyObjectValidation = (childSchema: ObjectShape) => {
  return object().shape(childSchema);
};

const optionalObjectValidation = (childSchema: ObjectShape) => {
  return mixed().test('is-valid-object', 'Invalid object data', function (value) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return true; // skip validation if not a valid object
    }
    // validate the object using the child schema
    try {
      const shapeSchema = object().shape(childSchema);
      shapeSchema.validateSync(value, { abortEarly: false });
      return true;
    } catch (e) {
      return this.createError({ message: 'Invalid object data' });
    }
  });
};

const objectArrayValidation = (childSchema: ObjectShape) => {
  return array().of(object().shape(childSchema));
};

const objectArrayValidationWithAtLeastOneItem = (childSchema: ObjectShape) => {
  return array().of(object().shape(childSchema)).min(1, 'At least one item is required');
};

const dependencyValidationWithSpecificValue = (fieldName: string, value: unknown) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0] && selectedValue[0].value === value) {
      return InputValidationRules.StringRequired;
    }
    return string().notRequired();
  });
};

const checkStringRequiredWhenRadioIsTrue = (fieldName: string, value: unknown) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0] && selectedValue[0] === value) {
      return InputValidationRules.StringRequired;
    }
    return string().notRequired();
  });
};

const checkEmailListWhenRadioIsTrue = (fieldName: string, value: string) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0] && selectedValue[0] === value) {
      return InputValidationRules.EmailListRequired;
    }
    return string().notRequired();
  });
};

const dependencyValidationWithSpecificValueForDropdown = (fieldName: string, value: number) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0] && selectedValue[0].value === value) {
      return InputValidationRules.DropDownRequired();
    }
    return object().notRequired();
  });
};

const dependencyValidationWithSpecificValueForDynamicInput = (
  fieldName: string,
  conditionValues: unknown[] | unknown,
  requiredRule: AnySchema | AnySchema[],
  notRequiredRule: AnySchema,
  labelChecked?: boolean
) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0]) {
      if (Array.isArray(conditionValues)) {
        const sValue = labelChecked ? selectedValue[0]?.label : selectedValue[0]?.value || selectedValue[0];
        const itemIndex = conditionValues.indexOf(sValue);
        if (itemIndex > -1) {
          if (Array.isArray(requiredRule)) {
            return requiredRule[itemIndex];
          }
          return requiredRule;
        }
      } else {
        if (conditionValues) {
          return requiredRule;
        }
      }
    }
    return notRequiredRule;
  });
};

const dependencyValidationWithAnyValueForDynamicInput = (
  fieldName: string,
  requiredRule: AnySchema | AnySchema[],
  notRequiredRule: AnySchema
) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0]) {
      const sValue = selectedValue[0]?.value || selectedValue[0];
      if (sValue) {
        if (Array.isArray(requiredRule)) {
          return requiredRule;
        }
        return requiredRule;
      }
    }
    return notRequiredRule;
  });
};

const atLeastOneValidItem = (
  childSchema: ObjectShape,
  errorMessage = 'At least one item must satisfy the validation rules.'
) => {
  return array().test('at-least-one-valid', errorMessage, (items) => {
    if (!Array.isArray(items) || items.length === 0) return false;
    return items.some((item) => {
      try {
        // Validate each item individually
        object().shape(childSchema).validateSync(item, { abortEarly: false });
        return true; // If validation succeeds, return true
      } catch (error) {
        return false; // If validation fails, return false
      }
    });
  });
};

const integerOnlyValidation = number()
  .transform((value, originalValue) => (originalValue === '' ? null : value))
  .nullable()
  .required('Required!')
  .integer('Must be an integer. Ex: 1, 2, 3...')
  .typeError('Must be a number');

const numberValidationWithMinMax = (min = 0, max = Infinity) => {
  let schema = number()
    .transform((value, originalValue) => (originalValue === '' ? null : value))
    .nullable()
    .required('Required!')
    .typeError('Must be a number')
    .min(min, `Minimum value ${min}`);

  // Apply max validation **only if** max is a finite number
  if (Number.isFinite(max)) {
    schema = schema.max(max, `Maximum value ${max}`);
  }

  return schema;
};

const dependencyValidationForSingleFile = (
  fieldName: string,
  conditionValue: string,
  requiredRule: AnySchema,
  notRequiredRule: AnySchema
) => {
  return object().when(fieldName, (selectedValue) => {
    if (selectedValue[0]) {
      if (Array.isArray(selectedValue[0])) {
        const selectedFileValue = selectedValue[0];
        if (selectedFileValue[0]?.includes(conditionValue)) {
          return requiredRule;
        }
        return notRequiredRule;
      }
    }
    return notRequiredRule;
  });
};

export const InputValidationRules = {
  Object: object(),
  ObjectRequired: object().required('Required!'),
  StringRequired: string().required('Required!'),
  DynamicStringRequired: checkStringRequired,
  LoginPasswordRequired: string().required('Password is required.'),
  OldPasswordRequired: string().required('Old Password is required.'),
  NumberRequired: number().required('Required!'),
  NumberNotRequired: number()
    .notRequired()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value)),
  EmailRequired: string().required('Required!').email('Valid email required!'),
  AgeRequired: number().required().positive().integer(),
  Email: string().test('Email must be a valid email address', (value) => !value || checkUserEmail(value)),
  String: string(),
  Number: number(),
  Age: number().positive().integer(),
  Website: string().url().nullable(),
  Date: date().default(() => new Date()),
  // Logging in only checks that something was typed: accounts made before usernames had
  // a format (some contain spaces) must still be able to log in
  UserNameRequired: string().required('Username or Email is required.'),
  // Choosing a username (sign-up, invitations, adding a worker)
  NewUsernameRequired: string().required('Username is required.').test(checkNewUsername),
  NewUsernameNotRequired: string().notRequired().test(checkOptionalNewUsername),
  EmailListRequired: string().required('Required!').test(checkEmailList),
  PasswordRequired: string().required('Password is required.').test(checkPassword),
  NewPasswordRequired: string().required('Required').test(checkPassword),
  PasswordRequiredWithMessage: passwordValidationWithMessage,
  // The code in a password reset email
  VerificationCodeRequired: string()
    .required('Verification code is required')
    .matches(/^\d{6}$/, 'Code must be 6 digits'),
  RetypePasswordMatched: string()
    .required(`Required`)
    .oneOf([ref('newPassword'), ref('password')], "Password didn't matched."),
  FileRequired: mixed().test('fileFormat', 'Invalid file format, only accept images.', (value) => {
    return !!(value && (value as { length?: number }).length);
  }),
  // A single File from a FileInput control (any file type, unlike FileRequired above).
  // nullable() so an empty picker (null) reaches the test and gets its message, not yup's default.
  SingleFileRequired: mixed().nullable().test(
    'singleFileRequired',
    'Please attach a file.',
    (value) => typeof File !== 'undefined' && value instanceof File
  ),
  SingleFileNotRequired: mixed().nullable().notRequired(),
  DropDownRequired: checkDropDownField,
  ObjectNotRequired: object().notRequired(),
  StringNotRequired: string().notRequired(),
  StringRequiredWithMessage: stringValidationWithMessage,
  CheckBoxRequired: boolean().oneOf([true]),
  BooleanNotRequired: boolean().notRequired(),
  SelectOne: boolean().oneOf([true]),
  EmailWithMessage: emailValidationWithMessage,
  DependencyRequired: dependencyValidation,
  DependencyTextFieldRequiredWithArray: dependencyTextFieldValidationWithArray,
  ObjectArrayValidation: objectArrayValidation,
  ObjectArrayValidationWithAtLeastOneItem: objectArrayValidationWithAtLeastOneItem,
  ObjectValidation: dependencyObjectValidation,
  DependencyRequiredWithSpecificValue: dependencyValidationWithSpecificValue,
  StringRequiredWhenRadioOptionIsTrue: checkStringRequiredWhenRadioIsTrue,
  ArrayRequired: array().min(1, 'Required!'),
  ArrayNotRequired: array().notRequired(),
  DependencyValidationForDropdownWithSpecificValue: dependencyValidationWithSpecificValueForDropdown,
  DependencyValidationForDynamicInputWithSpecificValue: dependencyValidationWithSpecificValueForDynamicInput,
  DependencyValidationForSingleFile: dependencyValidationForSingleFile,
  OptionalObjectValidation: optionalObjectValidation,
  EmailListRequiredWhenRadioOptionIsTrue: checkEmailListWhenRadioIsTrue,
  DependencyValidationWithAnyValueForDynamicInput: dependencyValidationWithAnyValueForDynamicInput,
  DependencyValidationOfArrayWithIsSelectedFilter: dependencyValidationOfArrayWithIsSelectedFilter,
  AtLeastOneValidItem: atLeastOneValidItem,
  IntegerOnly: integerOnlyValidation,
  NumberValidationWithRange: numberValidationWithMinMax,
};
