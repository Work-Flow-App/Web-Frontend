import { styled } from '@mui/material/styles';
import AttachFileIcon from '@mui/icons-material/AttachFile';


// ─── Icons ────────────────────────────────────────────────────────────────

// ─── Step Content & Header ─────────────────────────────────────────────────

// ─── Expanded Panel ────────────────────────────────────────────────────────

// ─── Header Controls & Buttons (White Background) ──────────────────────────

// ─── Add Step Button Card (At bottom of timeline) ───────────────────────────

// ─── Notes & Event Notes ───────────────────────────────────────────────────

// ─── File Icons & Hidden File Input ─────────────────────────────────────────

export const StyledAttachFileIcon = styled(AttachFileIcon)(({ theme }) => ({
  fontSize: 24,
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(0.5),
}));

export const StyledAttachFileSmallIcon = styled(AttachFileIcon)(() => ({
  fontSize: 14,
}));

export const HiddenFileInput = styled('input')(() => ({
  display: 'none',
}));

// ─── Legacy style object export for backwards compatibility ────────────────

export const styles = {};