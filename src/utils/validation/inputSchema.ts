import { object, string, number, ref, mixed, boolean, array } from 'yup';
import type { TestContext, AnySchema } from 'yup';

type ObjectShape = Record<string, AnySchema>;

export const generateFormValidationSchema = (schema: Record<string, AnySchema>) => {
  return object(schema).required();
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









const objectArrayValidation = (childSchema: ObjectShape) => {
  return array().of(object().shape(childSchema));
};












export const InputValidationRules = {
  StringRequired: string().required('Required!'),
  LoginPasswordRequired: string().required('Password is required.'),
  NumberNotRequired: number()
    .notRequired()
    .transform((value, originalValue) => (originalValue === '' ? undefined : value)),
  EmailRequired: string().required('Required!').email('Valid email required!'),
  String: string(),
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
  // A single File from a FileInput control (any file type, unlike FileRequired above).
  // nullable() so an empty picker (null) reaches the test and gets its message, not yup's default.
  SingleFileRequired: mixed().nullable().test(
    'singleFileRequired',
    'Please attach a file.',
    (value) => typeof File !== 'undefined' && value instanceof File
  ),
  SingleFileNotRequired: mixed().nullable().notRequired(),
  DropDownRequired: checkDropDownField,
  StringNotRequired: string().notRequired(),
  BooleanNotRequired: boolean().notRequired(),
  ObjectArrayValidation: objectArrayValidation
};
