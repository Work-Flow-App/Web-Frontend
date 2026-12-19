import { styled } from '@mui/material/styles';
import { Box, Typography, Button } from '@mui/material';
import GoogleMap from '../../../../components/UI/GoogleMap/GoogleMap';

export const SectionContainer = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  borderRadius: '0.75rem',
  border: `0.0625rem solid ${theme.palette.divider}`,
  overflow: 'hidden',
  display: 'flex',
  flexDirection: 'column',
}));

export const SectionHeader = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2, 2.5),
  borderBottom: `0.0625rem solid ${theme.palette.divider}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
}));

export const SectionTitle = styled(Typography)(({ theme }) => ({
  fontSize: '0.875rem',
  fontWeight: 600,
  color: theme.palette.text.secondary,
  letterSpacing: '0.03125rem',
  textTransform: 'uppercase',
}));

export const FieldsList = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing(1, 0),
}));

export const FieldRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(1.25, 2.5),
  minHeight: '3.5rem',
  // A long value drops to its own full-width line under the label (Edit stays on the label line)
  // While editing, the box drops under the label at full width, with Cancel / Save underneath
  '&:has(.edit-box)': {
    flexWrap: 'wrap',
    '& > .edit-box': { order: 3, flexBasis: '100%', marginTop: theme.spacing(1) },
    '& > :not(.edit-box)': { order: 1 },
    '& > .MuiTypography-root:first-of-type + .MuiTypography-root, & > .MuiTypography-root': { flex: 1 },
  },
  '&:has(.long-value)': {
    flexWrap: 'wrap',
    '& > .long-value': { order: 3, flexBasis: '100%', marginTop: theme.spacing(0.5) },
    '& > :not(.long-value)': { order: 1 },
    '& > .MuiTypography-root:first-of-type + .MuiTypography-root': { flex: 1 },
  },
}));

export const FieldIconContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: theme.palette.text.secondary,
  marginRight: theme.spacing(2),
  '& svg': {
    fontSize: '1.25rem',
  },
}));

export const FieldLabel = styled(Typography)(({ theme }) => ({
  fontSize: '0.875rem',
  color: theme.palette.text.secondary,
  width: '7.5rem',
  flexShrink: 0,
}));

export const FieldValue = styled(Typography, {
  shouldForwardProp: (prop) => prop !== '$notSet',
})<{ $notSet?: boolean }>(({ theme, $notSet }) => ({
  fontSize: '0.875rem',
  color: $notSet ? theme.palette.text.disabled : theme.palette.text.primary,
  fontWeight: $notSet ? 400 : 500,
  flex: 1,
  minWidth: 0,
  wordBreak: 'break-word',
  overflowWrap: 'break-word',
  whiteSpace: 'pre-wrap',
  fontStyle: $notSet ? 'italic' : 'normal',
}));

export const FieldAction = styled(Box)(({ theme }) => ({
  marginLeft: 'auto',
  flexShrink: 0,
  display: 'flex',
  alignItems: 'center',
  paddingLeft: theme.spacing(1),
}));

export const ActionButton = styled(Button)(({ theme }) => ({
  textTransform: 'none',
  fontSize: '0.875rem',
  fontWeight: 600,
  padding: theme.spacing(0.5, 1),
  minWidth: 'auto',
}));

export const DividerLine = styled(Box)(({ theme }) => ({
  height: '0.0625rem',
  backgroundColor: theme.palette.divider,
  margin: theme.spacing(1, 2.5),
}));

export const InlineEditContainer = styled(Box)(() => ({
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '0.5rem',
  '& > .MuiInputBase-root, & > .MuiSelect-root': { flex: '1 1 100%', minWidth: 0 },
  '& .edit-actions': { display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', flexBasis: '100%' },
}));

export const MapEditWrapper = styled(Box)(({ theme }) => ({
  padding: '0.5rem 1.25rem 0.5rem 1.25rem',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  borderBottom: `0.0625rem solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  // Target the autocomplete search input inside GoogleMap
  '& .MuiAutocomplete-root .MuiOutlinedInput-root': {
    height: '2.25rem',
    fontSize: '0.875rem',
    borderRadius: '0.375rem',
    backgroundColor: theme.palette.background.paper,
    padding: '0.125rem 0.5625rem',
    '& input': {
      padding: '0 !important',
    }
  },
}));

export const StyledGoogleMap = styled(GoogleMap)(() => ({
  height: '100% !important',
  // Scale Map/Satellite toggle container (top-left)
  '& .gm-style-mtc': {
    transform: 'scale(0.65) !important',
    transformOrigin: 'top left !important',
  },
  // Scale top-right control container (Fullscreen) slightly smaller
  '& .gm-style > div > .gmnoprint:has(.gm-svpc), & .gm-style > div > .gmnoprint:has(.gm-fullscreen-control)': {
    transform: 'scale(0.65) !important',
    transformOrigin: 'top right !important',
  },
  // Hide Street View Pegman completely
  '& .gm-svpc': {
    display: 'none !important',
  },
  // Scale bottom-right control container (Zoom controls) slightly smaller
  '& .gm-style > div > .gmnoprint:has(.gm-bundled-control), & .gm-bundled-control': {
    transform: 'scale(0.65) !important',
    transformOrigin: 'bottom right !important',
  },
}));


// Labels each group of rows with where its data lives (customer/client record, the job
// itself, or the job's template), so similarly named fields aren't mistaken for each other.
export const GroupHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.25),
  padding: theme.spacing(1.5, 2.5, 0.5),
}));

export const GroupTitle = styled(Typography)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.75),
  '& svg': {
    fontSize: '1rem',
  },
  fontSize: '0.75rem',
  fontWeight: 700,
  color: theme.palette.primary.main,
  letterSpacing: '0.03125rem',
  textTransform: 'uppercase',
}));

export const GroupCaption = styled(Typography)(({ theme }) => ({
  fontSize: '0.75rem',
  color: theme.palette.text.secondary,
}));
