import React, { useEffect } from 'react';
import { Button } from '../Button';
import * as S from './NotFoundState.styles';
import { rem } from '../Typography/utility';

// The shared Button sets a 350–400px min width at laptop sizes, too wide for a pair of
// buttons side by side; "&&" makes this override win over those media rules.
const actionSx = { '&&': { minWidth: rem(168), minHeight: rem(48) } };

export interface NotFoundAction {
  label: string;
  onClick: () => void;
}

export interface NotFoundStateProps {
  title: string;
  message: string;
  /** The main way out, e.g. "Back to jobs" */
  primaryAction: NotFoundAction;
  /** Optional second way out, e.g. "Go back" */
  secondaryAction?: NotFoundAction;
  /** Show the large "404" mark (for an unknown address) instead of an icon */
  showCode?: boolean;
  /** Icon for a missing record (a job, a form…). Ignored when showCode is set */
  icon?: React.ReactNode;
  /** Fill most of the screen (the 404 page) rather than a page's content area */
  fullPage?: boolean;
  /** Browser tab title while this is showing, e.g. "Page not found" */
  documentTitle?: string;
}

/**
 * What people see when an address or a record doesn't exist. Shared by the 404 page and
 * detail pages (job, equipment, form…) so a missing item always explains itself and offers
 * a way out, instead of a blank page.
 */
export const NotFoundState: React.FC<NotFoundStateProps> = ({
  title,
  message,
  primaryAction,
  secondaryAction,
  showCode = false,
  icon,
  fullPage = false,
  documentTitle,
}) => {
  useEffect(() => {
    if (!documentTitle) return;
    const previous = document.title;
    const own = `${documentTitle} | WorkFloow`;
    document.title = own;
    // Put the title back if this goes away on the same page (e.g. after "Try again" works)
    return () => {
      if (document.title === own) document.title = previous;
    };
  }, [documentTitle]);

  return (
  <S.Root $fullPage={fullPage} role="status">
    <S.Content>
      {showCode ? (
        <S.Code aria-hidden="true">
          4<S.Ring />4
        </S.Code>
      ) : (
        icon && <S.IconTile aria-hidden="true">{icon}</S.IconTile>
      )}
      <S.Title>{title}</S.Title>
      <S.Message>{message}</S.Message>
      <S.Actions>
        {secondaryAction && (
          <Button variant="outlined" onClick={secondaryAction.onClick} sx={actionSx}>
            {secondaryAction.label}
          </Button>
        )}
        <Button onClick={primaryAction.onClick} sx={actionSx}>
          {primaryAction.label}
        </Button>
      </S.Actions>
    </S.Content>
  </S.Root>
  );
};
