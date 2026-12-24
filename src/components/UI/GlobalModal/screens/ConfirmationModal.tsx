import { AskDialog } from '../../AskDialog';
import type { AskChoice } from '../../AskDialog';
import { useGlobalModalOuterContext } from '../context';
import { CONFIRMATION_MODAL_DEFAULTS } from '../Utils/GlobalConst';
import { wordsOf } from './confirmationWords';
import type { ConfirmationModalProps } from './IConfirmationModal';

/** "Are you sure?" with big clear buttons. Open it as the direct child of the global modal. */
export const ConfirmationModal = ({
  title = CONFIRMATION_MODAL_DEFAULTS.title,
  message,
  confirmButtonText = CONFIRMATION_MODAL_DEFAULTS.confirmButtonText,
  cancelButtonText = CONFIRMATION_MODAL_DEFAULTS.cancelButtonText,
  onConfirm,
  onCancel,
  description,
  variant = CONFIRMATION_MODAL_DEFAULTS.variant,
}: ConfirmationModalProps) => {
  const { resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const words = wordsOf(title, message, description);

  const close = (then?: () => void) => {
    then?.();
    resetGlobalModalOuterProps();
  };

  const cancel: AskChoice = { label: cancelButtonText, look: 'plain', onPick: () => close(onCancel) };
  // When something would be lost, the way back comes first
  const choices: AskChoice[] =
    variant === 'danger'
      ? [cancel, { label: confirmButtonText, look: 'danger', onPick: () => close(onConfirm) }]
      : [{ label: confirmButtonText, look: 'main', onPick: () => close(onConfirm) }, cancel];

  return <AskDialog open title={words.title} text={words.text} choices={choices} onClose={() => close(onCancel)} />;
};
