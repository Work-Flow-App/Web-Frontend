import * as S from './GlobalModal.styled';
import { Suspense, isValidElement } from 'react';
import type { IGlobalModal } from './IGlobalModal';
import { GlobalModalInnerContextProvider, useGlobalModalOuterContext, useGlobalModalInnerContext } from './context';
import { CircularProgress, Box } from '@mui/material';
import { Button } from '../Button';
import { ConfirmationModal } from './screens/ConfirmationModal';

const PageLoader = () => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
    <CircularProgress />
  </Box>
);

export const BaseGlobalModal = (props: IGlobalModal) => {
  // Children that is passed from the Global Model
  const { children } = props;

  // Global Modal State context from pageWrapper
  const { resetGlobalModalOuterProps } = useGlobalModalOuterContext();

  // Global Modal Inner State
  const {
    globalModalInnerConfig: {
      hideFooter,
      confirmButtonOnly,
      confirmModalButtonText,
      cancelButtonOnly,
      cancelButtonText,
      isConfirmDisabled,
    },
    modalTitle,
    activeScreen,
    resetActiveScreen,
    updateActiveScreen,
    onClose,
    onConfirm,
    headerActionButton,
    skipResetModal,
  } = useGlobalModalInnerContext();

  const isFirstScreen = activeScreen === 0;

  // Call Back Handlers
  const handleBackButtonClick = () => {
    updateActiveScreen(activeScreen - 1);
  };

  const resetModal = () => {
    resetActiveScreen();
    resetGlobalModalOuterProps();
  };

  const handleConfirmButtonClick = () => {
    onConfirm?.();
    if (!skipResetModal) {
      resetModal();
    }
  };

  const handleCancelButtonClick = () => {
    onClose?.();
    resetModal();
  };

  const ModalBodyClassName = 'globalModalBody';

  return (
    <S.ModalContentWrapper>
      <S.ModalHeaderWrapper>
        <S.ModalHeaderContent>
          <S.ModalTitle>{modalTitle}</S.ModalTitle>

          {!!headerActionButton && <S.ModalHeaderButton>{headerActionButton}</S.ModalHeaderButton>}
        </S.ModalHeaderContent>
      </S.ModalHeaderWrapper>
      <S.ModalBody className={ModalBodyClassName}>{children}</S.ModalBody>
      {!hideFooter && (
        <S.ModalFooterWrapper>
          {confirmButtonOnly ? (
            <Button size="small" variant="contained" color="primary" onClick={handleConfirmButtonClick} disabled={isConfirmDisabled}>
              {confirmModalButtonText}
            </Button>
          ) : cancelButtonOnly ? (
            <Button size="small" variant="outlined" color="secondary" onClick={handleCancelButtonClick}>
              {cancelButtonText || 'Cancel'}
            </Button>
          ) : (
            <>
              <Button size="small" variant="outlined" color="secondary" onClick={handleCancelButtonClick}>
                {cancelButtonText || 'Cancel'}
              </Button>
              {!isFirstScreen && (
                <Button size="small" variant="outlined" color="secondary" onClick={handleBackButtonClick}>
                  Back
                </Button>
              )}
              <Button size="small" variant="contained" color="primary" onClick={handleConfirmButtonClick} disabled={isConfirmDisabled}>
                {confirmModalButtonText}
              </Button>
            </>
          )}
        </S.ModalFooterWrapper>
      )}
    </S.ModalContentWrapper>
  );
};

export const GlobalModal = () => {
  // Global Modal State context from pageWrapper
  const { globalModalOuterProps } = useGlobalModalOuterContext();

  if (!globalModalOuterProps.isOpen) return <></>;

  // A question brings its own window, so it needs no title bar or footer around it
  const { children } = globalModalOuterProps;
  if (isValidElement(children) && children.type === ConfirmationModal) return children;

  try {
    return (
      <>
        <S.ModalOverlay />
        <GlobalModalInnerContextProvider>
          <S.ModalContainerWrapper size={globalModalOuterProps.size}>
            <Suspense fallback={<PageLoader />}>
              <BaseGlobalModal>{globalModalOuterProps.children}</BaseGlobalModal>
            </Suspense>
          </S.ModalContainerWrapper>
        </GlobalModalInnerContextProvider>
      </>
    );
  } catch (error) {
    console.error('Error rendering GlobalModal:', error);
    return <></>;
  }
};
