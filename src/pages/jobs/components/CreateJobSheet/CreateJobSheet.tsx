import React, { useCallback, useState } from 'react';
import { Fade, Modal, Slide, useMediaQuery, useTheme } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { Button } from '../../../../components/UI/Button';
import {
  GlobalModalInnerContextProvider,
  useGlobalModalInnerContext,
} from '../../../../components/UI/GlobalModal/context';
import { AddJobWizard } from '../AddJobWizard/AddJobWizard';
import { WIZARD_STEPS } from '../AddJobWizard/wizardSteps';
import type { WizardData } from '../AddJobWizard/AddJobWizard';
import { SheetStepper } from './SheetStepper';
import { BeforeYouCreate } from './BeforeYouCreate';
import { WorkOrderBar, WorkOrderTicket } from './WorkOrderTicket';
import * as S from './CreateJobSheet.styles';

export interface CreateJobSheetProps {
  open: boolean;
  /** Called when the user cancels or closes the sheet. */
  onClose: () => void;
  /** Called after the job is created or saved. */
  onSuccess?: () => void;
  /** Pass a job id to edit an existing job instead of creating one. */
  jobId?: number;
}

/**
 * Design 6 – "Create job" side sheet.
 *
 * Reuses the existing AddJobWizard steps (validation, API calls, edit mode) unchanged:
 * each step registers its title, button text and confirm handler on the GlobalModal
 * inner context, and this sheet renders that context as its own header, stepper and footer.
 *
 * Wide screens (lg+): sheet on the right, live work-order ticket on the left.
 * Tablets (below lg): full-width sheet with a slim work-order bar.
 * Phones (below sm): single-column forms, step dots only, sticky footer.
 */
export const CreateJobSheet: React.FC<CreateJobSheetProps> = ({ open, onClose, onSuccess, jobId }) => {
  const theme = useTheme();
  const isWide = useMediaQuery(theme.breakpoints.up('lg'));

  return (
    <Modal
      open={open}
      // A stray click or Escape must not throw away what was typed; use Close or Cancel.
      onClose={(_event, reason) => {
        if (reason === 'backdropClick' || reason === 'escapeKeyDown') return;
        onClose();
      }}
      closeAfterTransition
      aria-labelledby="create-job-sheet-title"
      slotProps={{
        backdrop: { sx: S.backdropSx(theme.palette.mode === 'dark') },
      }}
    >
      <S.Frame>
        {/* Only mount the wizard while open so every opening starts fresh. */}
        {open && (
          <GlobalModalInnerContextProvider>
            <SheetLayout isWide={isWide} onClose={onClose} onSuccess={onSuccess} jobId={jobId} />
          </GlobalModalInnerContextProvider>
        )}
      </S.Frame>
    </Modal>
  );
};

interface SheetLayoutProps {
  isWide: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  jobId?: number;
}

const SheetLayout: React.FC<SheetLayoutProps> = ({ isWide, onClose, onSuccess, jobId }) => {
  const theme = useTheme();
  const isPhone = useMediaQuery(theme.breakpoints.down('sm'));
  const {
    activeScreen,
    updateActiveScreen,
    resetActiveScreen,
    modalTitle,
    onConfirm,
    onClose: onStepClose,
    globalModalInnerConfig: { confirmModalButtonText, isConfirmDisabled },
  } = useGlobalModalInnerContext();

  const [wizardData, setWizardData] = useState<WizardData>({});
  const handleDataChange = useCallback((data: WizardData) => setWizardData(data), []);

  const isEdit = !!jobId;
  const totalSteps = WIZARD_STEPS.length;
  const isFirst = activeScreen === 0;

  const handleCancel = () => {
    onStepClose?.();
    resetActiveScreen();
    onClose();
  };

  const handleSuccess = () => {
    resetActiveScreen();
    onSuccess?.();
  };

  const ticketProps = { data: wizardData, activeStep: activeScreen, totalSteps, isEdit };

  return (
    <>
      {isWide && (
        <Fade in timeout={400}>
          <S.TicketArea>
            <WorkOrderTicket {...ticketProps} />
          </S.TicketArea>
        </Fade>
      )}

      <Slide in direction="left" timeout={{ enter: 420, exit: 260 }} easing="cubic-bezier(0.16, 1, 0.3, 1)">
        <S.Sheet role="dialog" aria-modal="true" aria-labelledby="create-job-sheet-title">
          <S.Header>
            <S.TitleRow>
              <S.TitleText>
                <S.Title id="create-job-sheet-title">{isEdit ? 'Edit job' : 'Create job'}</S.Title>
                <S.StepLine>
                  Step {activeScreen + 1} of {totalSteps}
                  {modalTitle ? ` · ${modalTitle}` : ''}
                </S.StepLine>
              </S.TitleText>
              <S.CloseButton aria-label="Close" onClick={handleCancel}>
                <CloseRoundedIcon fontSize="small" />
              </S.CloseButton>
            </S.TitleRow>

            {!isWide && <WorkOrderBar {...ticketProps} />}

            <SheetStepper steps={WIZARD_STEPS} activeStep={activeScreen} onStepClick={updateActiveScreen} compact={isPhone} />
          </S.Header>

          {/* Body: the existing wizard steps */}
          <S.Body>
            <AddJobWizard variant="sheet" jobId={jobId} onSuccess={handleSuccess} onDataChange={handleDataChange} />
            {activeScreen === totalSteps - 1 && <BeforeYouCreate data={wizardData} onEdit={updateActiveScreen} />}
          </S.Body>

          {/* Footer – same place on every step */}
          <S.Footer>
            {!isPhone && (
              <Button variant="outlined" color="secondary" onClick={handleCancel}>
                Cancel
              </Button>
            )}
            <S.Spacer />
            <Button variant="outlined" color="secondary" disabled={isFirst} onClick={() => updateActiveScreen(activeScreen - 1)}>
              Back
            </Button>
            <Button
              variant="contained"
              color="primary"
              disabled={isConfirmDisabled}
              onClick={() => onConfirm?.()}
              sx={S.nextButtonSx}
            >
              {confirmModalButtonText || 'Next'}
            </Button>
          </S.Footer>
        </S.Sheet>
      </Slide>
    </>
  );
};
