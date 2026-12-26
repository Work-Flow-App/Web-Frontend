import React from 'react';
import { IconButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import * as S from './JobOverview.styles';

interface SidePanelProps {
  open: boolean;
  title: string;
  onClose: () => void;
  /** Buttons that stay at the bottom while the panel scrolls */
  footer?: React.ReactNode;
  /** The content starts at the very top, so the close button floats over it instead of having a bar */
  bleed?: boolean;
  children: React.ReactNode;
}

/** Slides in from the right on a computer; fills the screen on a phone. */
export const SidePanel: React.FC<SidePanelProps> = ({ open, title, onClose, footer, bleed, children }) => (
  <S.Panel
    anchor="right"
    open={open}
    onClose={onClose}
    // Above the phone's bottom menu, below the app's pop-up windows
    sx={{ zIndex: (theme) => theme.zIndex.drawer + 10 }}
    slotProps={{
      paper: { role: 'dialog', 'aria-label': title },
      // The panel takes the focus as it opens, so a field meant to be typed in gets it back once it's in place
      transition: { onEntered: (panel: HTMLElement) => panel.querySelector<HTMLElement>('[data-autofocus]')?.focus() },
    }}
  >
    {bleed ? (
      <>
        <S.FloatingClose>
          <IconButton onClick={onClose} aria-label="Close">
            <CloseRoundedIcon />
          </IconButton>
        </S.FloatingClose>
        <S.PanelBleed>{children}</S.PanelBleed>
      </>
    ) : (
      <>
        <S.PanelHead>
          <h2>{title}</h2>
          <IconButton onClick={onClose} aria-label="Close" sx={{ width: 46, height: 46, mr: -1 }}>
            <CloseRoundedIcon />
          </IconButton>
        </S.PanelHead>
        <S.PanelBody>{children}</S.PanelBody>
      </>
    )}
    {footer && <S.PanelFoot>{footer}</S.PanelFoot>}
  </S.Panel>
);
