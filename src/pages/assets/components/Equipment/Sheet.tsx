import React from 'react';
import { Dialog } from '@mui/material';
import * as S from './Equipment.styles';

interface SheetProps {
  open: boolean;
  /** Id of the heading that names the window */
  labelledBy: string;
  width?: number;
  onClose: () => void;
  children: React.ReactNode;
}

/** A window in the middle of the screen, or one that comes up from the bottom of a phone. */
export const Sheet: React.FC<SheetProps> = ({ open, labelledBy, width = 640, onClose, children }) => (
  <Dialog
    open={open}
    onClose={onClose}
    aria-labelledby={labelledBy}
    slotProps={{ paper: { sx: S.sheetPaper(width) }, container: { sx: S.sheetContainer }, backdrop: { sx: S.sheetBackdrop } }}
  >
    {children}
  </Dialog>
);
