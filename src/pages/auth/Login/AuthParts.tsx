/**
 * Building blocks shared by the auth pages that use the route-map design
 * (log in, sign up, password reset, email confirmation, invitations).
 */
import React, { useState } from 'react';
import { useFormContext, type FieldValues, type Path, type RegisterOptions } from 'react-hook-form';
import { Box } from '@mui/material';
import { RouteMapPhone } from './RouteMapPhone';
import { routeProgressForLit } from './useFormRouteProgress';
import { SUPPORT_EMAIL } from './constants';
import { RLInput } from './styles';
import * as styles from './styles';

// ─── Heading ──────────────────────────────────────────────────────────────────

interface AuthHeadingProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
}

export const AuthHeading: React.FC<AuthHeadingProps> = ({ title, subtitle }) => (
  <Box sx={styles.headingBox}>
    <Box component="h1" sx={styles.h1Style}>
      {title}
    </Box>
    {subtitle && (
      <Box component="p" sx={styles.subStyle}>
        {subtitle}
      </Box>
    )}
  </Box>
);

// ─── Log in / Start free tabs ─────────────────────────────────────────────────

export type AuthMode = 'login' | 'signup';

interface AuthTabsProps {
  active: AuthMode;
  onSelect: (mode: AuthMode) => void;
}

export const AuthTabs: React.FC<AuthTabsProps> = ({ active, onSelect }) => (
  <Box role="tablist" aria-label="Log in or start free" sx={styles.tabGroup}>
    {(['login', 'signup'] as const).map((mode) => (
      <Box
        key={mode}
        component="button"
        type="button"
        role="tab"
        aria-selected={active === mode}
        sx={active === mode ? styles.tabBtnActive : styles.tabBtnInactive}
        onClick={() => onSelect(mode)}
      >
        {mode === 'login' ? 'I have an account' : "I'm new here"}
      </Box>
    ))}
  </Box>
);

// ─── Form fields (react-hook-form, inside a FormProvider) ─────────────────────

export const AuthFieldError: React.FC<{ message?: string }> = ({ message }) =>
  message ? (
    <Box role="alert" sx={styles.errorAlert}>
      <Box component="span" sx={styles.errorAlertText}>
        {message}
      </Box>
    </Box>
  ) : null;

const useFieldError = (name: string): string | undefined => {
  const {
    formState: { errors },
  } = useFormContext();
  const message = errors[name]?.message;
  return typeof message === 'string' ? message : undefined;
};

interface AuthFieldProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  type?: 'text' | 'email';
  placeholder?: string;
  autoComplete?: string;
  readOnly?: boolean;
  options?: RegisterOptions<T, Path<T>>;
}

export function AuthField<T extends FieldValues>({
  name,
  label,
  type = 'text',
  placeholder,
  autoComplete,
  readOnly,
  options,
}: AuthFieldProps<T>) {
  const { register } = useFormContext<T>();
  const error = useFieldError(name);
  const id = `auth-${name}`;

  return (
    <Box sx={styles.fieldWrapper}>
      <Box component="label" htmlFor={id} sx={styles.fieldLabel}>
        {label}
      </Box>
      <RLInput
        id={id}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        readOnly={readOnly}
        aria-readonly={readOnly || undefined}
        aria-invalid={!!error}
        sx={readOnly ? styles.readOnlyInput : undefined}
        {...register(name, options)}
      />
      <AuthFieldError message={error} />
    </Box>
  );
}

interface AuthPasswordFieldProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  placeholder?: string;
  autoComplete?: 'new-password' | 'current-password';
  options?: RegisterOptions<T, Path<T>>;
  /** Shown under the input, e.g. a strength meter */
  hint?: React.ReactNode;
}

export function AuthPasswordField<T extends FieldValues>({
  name,
  label,
  placeholder,
  autoComplete = 'new-password',
  options,
  hint,
}: AuthPasswordFieldProps<T>) {
  const { register } = useFormContext<T>();
  const error = useFieldError(name);
  const [visible, setVisible] = useState(false);
  const id = `auth-${name}`;

  return (
    <Box sx={styles.fieldWrapper}>
      <Box component="label" htmlFor={id} sx={styles.fieldLabel}>
        {label}
      </Box>
      <Box sx={styles.passWrapper}>
        <RLInput
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          {...register(name, options)}
        />
        <Box
          component="button"
          type="button"
          aria-pressed={visible}
          sx={styles.eyeBtn}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? 'Hide' : 'Show'}
        </Box>
      </Box>
      {hint}
      <AuthFieldError message={error} />
    </Box>
  );
}

// ─── Buttons ──────────────────────────────────────────────────────────────────

const ArrowIcon = () => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

interface AuthSubmitButtonProps {
  children: React.ReactNode;
  disabled?: boolean;
  /** Set for a button outside a form, e.g. "Go to login" */
  onClick?: () => void;
}

export const AuthSubmitButton: React.FC<AuthSubmitButtonProps> = ({ children, disabled, onClick }) => (
  <Box
    component="button"
    type={onClick ? 'button' : 'submit'}
    disabled={disabled}
    onClick={onClick}
    sx={styles.submitBtn}
  >
    <Box component="span">{children}</Box>
    <ArrowIcon />
  </Box>
);

export const AuthLinkButton: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({
  onClick,
  children,
}) => (
  <Box component="button" type="button" sx={styles.backToLoginLink} onClick={onClick}>
    {children}
  </Box>
);

// ─── Status message (check your inbox, link didn't work, ...) ─────────────────

const ICON_PATHS = {
  mail: (
    <>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v5.5" />
      <path d="M12 16.5h.01" />
    </>
  ),
};

interface AuthStatusProps {
  icon: keyof typeof ICON_PATHS;
  title: React.ReactNode;
  children?: React.ReactNode;
}

export const AuthStatus: React.FC<AuthStatusProps> = ({ icon, title, children }) => (
  <Box sx={styles.successBox}>
    <Box
      aria-hidden="true"
      sx={icon === 'alert' ? styles.statusBadgeError : styles.vanBadge}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke={icon === 'alert' ? '#8A1C12' : '#0B0E0B'}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICON_PATHS[icon]}
      </svg>
    </Box>
    <Box component="h1" sx={styles.successH1}>
      {title}
    </Box>
    {children}
  </Box>
);

export const AuthStatusText: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Box component="p" sx={styles.successBody}>
    {children}
  </Box>
);

// ─── Phone map for a step of a flow ───────────────────────────────────────────

/** The phone header map with the first `lit` legs of the route done (0 to 3) */
export const PhoneStepMap: React.FC<{ lit: number }> = ({ lit }) => {
  const p = routeProgressForLit(Math.max(0, Math.min(3, lit)));
  return (
    <RouteMapPhone
      seg1={p.seg1}
      seg2={p.seg2}
      seg3={p.seg3}
      pin1Fill={p.pin1Fill}
      pin1Stroke={p.pin1Stroke}
      pin2Fill={p.pin2Fill}
      pin2Stroke={p.pin2Stroke}
      pin3Fill={p.pin3Fill}
      pin3Stroke={p.pin3Stroke}
      lit={p.lit}
    />
  );
};

// ─── Footer: support card + privacy note ──────────────────────────────────────

export const AuthFooter: React.FC<{ supportSubject: string }> = ({ supportSubject }) => (
  <>
    <Box sx={styles.supportCard}>
      <Box sx={styles.supportIconBox}>
        <Box
          component="svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0B0E0B"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          sx={styles.supportSvg}
        >
          {ICON_PATHS.mail}
        </Box>
      </Box>
      <Box sx={styles.supportTextStack}>
        <Box component="span" sx={styles.supportTitle}>
          Stuck? Just mail us.
        </Box>
        <Box
          component="a"
          href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(supportSubject)}`}
          sx={styles.supportEmailText}
        >
          {SUPPORT_EMAIL}
        </Box>
      </Box>
    </Box>
    <Box component="p" sx={styles.privacyRow}>
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </svg>
      <Box component="span">Your jobs and customer details are kept private</Box>
    </Box>
  </>
);
