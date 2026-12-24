import React from 'react';
import {
  Box,
  Typography,
  FormControl,
  Select,
  MenuItem as MuiMenuItem,
  styled,
} from '@mui/material';
import type { SelectProps } from '@mui/material';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import { rem } from '../../../components/UI/Typography/utility';
import { floowColors } from '../../../theme/colors';

// ─── Layout ───────────────────────────────────────────────────────────────────

export const SectionWrapper = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  gap: rem(16),
}));

export const SectionHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: rem(4),
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: rem(12),
    marginBottom: rem(8),
  },
}));

export const SectionTitle = styled(Typography)(({ theme }) => ({
  fontSize: rem(18),
  fontWeight: 700,
  color: theme.palette.text.primary,
  letterSpacing: rem(-0.2),
}));

// ─── Stat Box (Work In Progress) ──────────────────────────────────────────────

// ─── Pipeline Bar ─────────────────────────────────────────────────────────────

// ─── Two-column content layout ────────────────────────────────────────────────

// ─── Job Events List ──────────────────────────────────────────────────────────

// ─── Right Summary Panel ──────────────────────────────────────────────────────

// ─── Shared ───────────────────────────────────────────────────────────────────

export const LoadingBox = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: rem(60),
}));

// ─── Primary Workflow Dropdown Extras ─────────────────────────────────────────

export const HeaderRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  [theme.breakpoints.down('sm')]: {
    flexDirection: 'column',
    alignItems: 'stretch',
    gap: rem(8),
    width: '100%',
  },
}));

export const WorkflowFormControl = styled(FormControl)(({ theme }) => ({
  minWidth: rem(200),
  [theme.breakpoints.down('sm')]: {
    width: '100%',
  },
}));

export const WorkflowSelect = styled((props: SelectProps) =>
  React.createElement(Select, {
    ...props,
    MenuProps: {
      ...props.MenuProps,
      PaperProps: {
        ...props.MenuProps?.PaperProps,
        sx: {
          maxHeight: '25rem',
          borderRadius: rem(12),
          boxShadow: `0 ${rem(4)} ${rem(20)} rgba(0, 0, 0, 0.08)`,
          border: (t: any) => `${rem(1)} solid ${t.palette.divider}`,
          ...props.MenuProps?.PaperProps?.sx,
        },
      },
    },
  })
)(({ theme }) => ({
  fontSize: rem(13),
  fontWeight: 600,
  color: theme.palette.text.primary,
  backgroundColor: theme.palette.background.paper,
  borderRadius: rem(10),
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.divider,
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
  },
}));

export const WorkflowAdornment = styled(AccountTreeOutlinedIcon)(() => ({
  fontSize: rem(16),
  marginRight: rem(4),
  color: floowColors.text.muted,
}));

export const WorkflowMenuItemContent = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: rem(2),
  width: '100%',
}));

export const WorkflowName = styled('span')(() => ({
  fontSize: rem(13),
  fontWeight: 'inherit',
  color: 'inherit',
}));

export const WorkflowMenuItem = styled(MuiMenuItem, {
  shouldForwardProp: (prop) => prop !== 'isHighlighted' && prop !== 'isPrimary' && prop !== 'isPrimaryMode',
})<{ isHighlighted?: boolean; isPrimary?: boolean; isPrimaryMode?: boolean }>(
  ({ isHighlighted, isPrimary, isPrimaryMode }) => ({
    fontSize: rem(13),
    fontWeight: (isHighlighted || isPrimary) ? 700 : 400,
    backgroundColor: isHighlighted 
      ? `${floowColors.indigo.main}0a` 
      : isPrimary 
        ? `${floowColors.indigo.main}05`
        : 'transparent',
    color: (isHighlighted || isPrimary) 
      ? floowColors.indigo.main 
      : 'inherit',
    borderRadius: rem(6),
    marginLeft: rem(4),
    marginRight: rem(4),
    transition: 'all 0.15s ease-in-out',
    display: 'flex',
    alignItems: 'center',
    '&.Mui-selected': {
      backgroundColor: isHighlighted 
        ? `${floowColors.indigo.main}0f` 
        : isPrimary 
          ? `${floowColors.indigo.main}0a`
          : undefined,
      color: (isHighlighted || isPrimary) ? floowColors.indigo.main : undefined,
    },
    '&.Mui-selected:hover': {
      backgroundColor: isPrimaryMode
        ? (isHighlighted ? `${floowColors.indigo.main}0f` : 'transparent')
        : (isPrimary ? `${floowColors.indigo.main}0f` : undefined),
    },
    '&:hover': {
      backgroundColor: isPrimaryMode
        ? (isHighlighted ? `${floowColors.indigo.main}0f` : 'transparent')
        : isPrimary 
          ? `${floowColors.indigo.main}0a`
          : `${floowColors.grey[100]}80`,
      color: (isHighlighted || isPrimary) ? floowColors.indigo.main : undefined,
    },
  })
);

export const PrimaryTag = styled('span')(() => ({
  fontSize: rem(7.5),
  fontWeight: 800,
  textTransform: 'uppercase',
  color: floowColors.indigo.main,
  letterSpacing: rem(0.4),
  marginTop: rem(1),
  lineHeight: 1.1,
  flexShrink: 0,
}));

export const PrimaryMenuDivider = styled(Box)(({ theme }) => ({
  height: rem(1),
  backgroundColor: theme.palette.colors?.grey_100 || '#f3f4f6',
  margin: `${rem(4)} 0`,
}));

export const PrimaryMenuAction = styled(MuiMenuItem, {
  shouldForwardProp: (prop) => prop !== 'isSaveMode',
})<{ isSaveMode?: boolean }>(() => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(8),
  fontSize: rem(13),
  fontWeight: 700,
  color: floowColors.indigo.main,
  background: 'transparent',
  borderRadius: rem(6),
  margin: `${rem(6)} ${rem(8)}`,
  padding: `${rem(8)} ${rem(12)}`,
  border: `${rem(1)} solid ${floowColors.indigo.main}`,
  transition: 'all 0.15s ease-in-out',
  cursor: 'pointer',
  '&:hover': {
    background: `${floowColors.indigo.main}0d`,
    color: floowColors.indigo.main,
  },
  '&:active': {
    background: `${floowColors.indigo.main}1a`,
  },
}));

