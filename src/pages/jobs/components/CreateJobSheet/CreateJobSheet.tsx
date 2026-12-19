import React, { useCallback, useState } from 'react';
import { Box, Fade, IconButton, Modal, Slide, Typography, useMediaQuery, useTheme } from '@mui/material';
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

const SHEET_WIDTH = 640;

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
        backdrop: {
          sx: {
            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.55)' : 'rgba(238,237,231,0.6)',
            backdropFilter: 'blur(6px)',
          },
        },
      }}
    >
      <Box sx={{ position: 'fixed', inset: 0, display: 'flex', outline: 'none', pointerEvents: 'none' }}>
        {/* Only mount the wizard while open so every opening starts fresh. */}
        {open && (
          <GlobalModalInnerContextProvider>
            <SheetLayout isWide={isWide} onClose={onClose} onSuccess={onSuccess} jobId={jobId} />
          </GlobalModalInnerContextProvider>
        )}
      </Box>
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
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 5,
            }}
          >
            <WorkOrderTicket {...ticketProps} />
          </Box>
        </Fade>
      )}

      <Slide in direction="left" timeout={{ enter: 420, exit: 260 }} easing="cubic-bezier(0.16, 1, 0.3, 1)">
        <Box
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-job-sheet-title"
          sx={{
            pointerEvents: 'auto',
            ml: 'auto',
            width: { xs: '100%', lg: SHEET_WIDTH },
            height: '100%',
            bgcolor: 'background.paper',
            borderRadius: { xs: 0, lg: '28px 0 0 28px' },
            boxShadow: { lg: '-30px 0 80px rgba(21,23,26,0.10)' },
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              px: { xs: 2.25, sm: 4.5 },
              pt: { xs: 2.25, sm: 3.75 },
              display: 'flex',
              flexDirection: 'column',
              gap: { xs: 2, sm: 2.5 },
              userSelect: 'none',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                <Typography
                  id="create-job-sheet-title"
                  component="h2"
                  sx={{ fontSize: { xs: 22, sm: 24 }, fontWeight: 600, letterSpacing: '-0.3px' }}
                >
                  {isEdit ? 'Edit job' : 'Create job'}
                </Typography>
                <Typography color="text.secondary" noWrap sx={{ fontSize: 13 }}>
                  Step {activeScreen + 1} of {totalSteps}
                  {modalTitle ? ` · ${modalTitle}` : ''}
                </Typography>
              </Box>
              <IconButton
                aria-label="Close"
                onClick={handleCancel}
                sx={{ width: 44, height: 44, borderRadius: '14px', border: '1px solid', borderColor: 'divider' }}
              >
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            </Box>

            {!isWide && <WorkOrderBar {...ticketProps} />}

            <SheetStepper
              steps={WIZARD_STEPS}
              activeStep={activeScreen}
              onStepClick={updateActiveScreen}
              compact={isPhone}
            />
          </Box>

          {/* Body: the existing wizard steps */}
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              px: { xs: 2.25, sm: 4 },
              py: { xs: 2.25, sm: 2.75 },
              borderTop: '1px solid',
              borderColor: 'divider',
            }}
          >
            <AddJobWizard variant="sheet" jobId={jobId} onSuccess={handleSuccess} onDataChange={handleDataChange} />
            {activeScreen === totalSteps - 1 && <BeforeYouCreate data={wizardData} onEdit={updateActiveScreen} />}
          </Box>

          {/* Footer – same place on every step */}
          <Box
            sx={{
              px: { xs: 2.25, sm: 4 },
              py: { xs: 1.5, sm: 2 },
              pb: { xs: 'calc(12px + env(safe-area-inset-bottom))', sm: 2 },
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              userSelect: 'none',
            }}
          >
            {!isPhone && (
              <Button variant="outlined" color="secondary" onClick={handleCancel}>
                Cancel
              </Button>
            )}
            <Box sx={{ flex: 1 }} />
            <Button
              variant="outlined"
              color="secondary"
              disabled={isFirst}
              onClick={() => updateActiveScreen(activeScreen - 1)}
            >
              Back
            </Button>
            <Button
              variant="contained"
              color="primary"
              disabled={isConfirmDisabled}
              onClick={() => onConfirm?.()}
              sx={{ flex: { xs: 1, sm: 'none' }, minWidth: 120 }}
            >
              {confirmModalButtonText || 'Next'}
            </Button>
          </Box>
        </Box>
      </Slide>
    </>
  );
};
