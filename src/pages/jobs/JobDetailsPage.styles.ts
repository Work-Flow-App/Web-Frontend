import { Box, Typography, styled } from '@mui/material';
import { rem, Bold } from '../../components/UI/Typography/utility';
import { floowColors } from '../../theme/colors';

export const DetailsSection = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2.5),
  backgroundColor: theme.palette.colors.white,
  borderRadius: theme.spacing(1),
  border: `1px solid ${theme.palette.colors.grey_200}`,
  boxShadow: `0 1px 3px ${floowColors.shadow.md}`,
  height: '100%',
  minWidth: 0,
  overflowX: 'auto',
  [theme.breakpoints.down('md')]: {
    overflow: 'visible',
    overflowX: 'visible',
    position: 'relative',
    zIndex: 100,
  },
}));

export const PlaceholderText = styled(Typography)(({ theme }) => ({
  fontSize: rem(14),
  color: theme.palette.text.secondary,
  fontStyle: 'italic',
  padding: theme.spacing(2, 0),
}));





// New Job Details Layout Styles

export const WorkflowSidebar = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0),
  backgroundColor: theme.palette.colors.white,
  borderRadius: theme.spacing(1),
  border: `1px solid ${theme.palette.colors.grey_200}`,
  overflow: 'hidden',
}));

export const WorkflowSidebarHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.colors.grey_200}`,
  '@media (max-width: 600px)': {
    padding: theme.spacing(1.25, 1.5),
    gap: theme.spacing(1),
  },
}));

export const WorkflowSidebarTitle = styled('h3')(({ theme }) => ({
  fontSize: rem(14),
  fontWeight: theme.typography.fontWeightSemiBold,
  color: theme.palette.text.primary,
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  minWidth: 0,
  overflow: 'hidden',
  '@media (max-width: 600px)': {
    fontSize: rem(12),
    gap: theme.spacing(0.5),
  },
}));


export const StepDetailRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: theme.spacing(1),
  padding: theme.spacing(1, 0),
  fontSize: rem(12),
  color: theme.palette.text.secondary,
  '& .label': {
    fontWeight: theme.typography.fontWeightMedium,
  },
  '& .value': {
    color: theme.palette.text.primary,
  },
}));

export const StepActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1),
}));

export const EventNoteBox = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.colors.grey_50,
  borderRadius: theme.spacing(0.5),
  padding: theme.spacing(1.5),
  marginTop: theme.spacing(1),
}));

export const EventNoteHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: theme.spacing(1),
}));

export const EventNoteTitle = styled('span')(({ theme }) => ({
  fontSize: rem(12),
  fontWeight: theme.typography.fontWeightSemiBold,
  color: theme.palette.text.primary,
}));

export const EventNoteEditButton = styled('button')(({ theme }) => ({
  background: 'none',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
  fontSize: rem(12),
  fontWeight: theme.typography.fontWeightMedium,
  color: theme.palette.primary.main,
  transition: 'opacity 0.2s ease',
  '&:hover': {
    opacity: 0.7,
  },
  '&:disabled': {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
  '&.cancel': {
    color: theme.palette.text.secondary,
  },
  '&.delete': {
    color: floowColors.red.main,
  },
}));

export const EventNoteContent = styled('p')(({ theme }) => ({
  fontSize: rem(12),
  color: theme.palette.text.secondary,
  margin: 0,
  lineHeight: 1.5,
  whiteSpace: 'pre-wrap',
}));


// Comment Dialog Styles

// Detail Field Styles for new layout

// Header with back navigation
export const JobHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: theme.spacing(3),
}));

// Attachment & Comment Section Styles
export const AttachmentList = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
}));

export const AttachmentTileGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
  gap: theme.spacing(1),
}));

export const AttachmentTile = styled(Box)(({ theme }) => ({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.75),
  padding: theme.spacing(0.75),
  borderRadius: theme.spacing(0.75),
  border: `1px solid ${theme.palette.colors.grey_100}`,
  minWidth: 0,
}));

/** Sits over the preview's top-right corner, so the file name gets the tile's full width. */
export const AttachmentTileActions = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: theme.spacing(1.25),
  right: theme.spacing(1.25),
  display: 'flex',
  gap: theme.spacing(0.5),
  '& button': {
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.15)',
    '&:hover': { backgroundColor: theme.palette.background.paper },
  },
}));

export const AttachmentTileFooter = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  minWidth: 0,
}));

export const AttachmentFileName = styled(Box)(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  '& .name': {
    fontSize: rem(12),
    fontWeight: theme.typography.fontWeightMedium,
    color: theme.palette.text.primary,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  '& .desc': {
    fontSize: rem(11),
    color: theme.palette.text.secondary,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  '& .date': {
    fontSize: rem(10),
    color: theme.palette.text.secondary,
  },
}));

export const UploadDropzone = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing(2),
  cursor: 'pointer',
  border: `1px dashed ${theme.palette.colors.grey_300}`,
  borderRadius: theme.spacing(0.5),
  transition: 'border-color 0.2s ease, background-color 0.2s ease',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: theme.palette.colors.grey_50,
  },
}));

export const AddMoreButton = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(0.5),
  padding: theme.spacing(1),
  cursor: 'pointer',
  border: `1px dashed ${theme.palette.colors.grey_300}`,
  borderRadius: theme.spacing(0.5),
  fontSize: rem(12),
  color: theme.palette.text.secondary,
  transition: 'border-color 0.2s ease, color 0.2s ease',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    color: theme.palette.primary.main,
  },
}));

export const CommentList = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(1.5),
}));

export const CommentItemBox = styled(Box)(({ theme }) => ({
  borderBottom: `1px solid ${theme.palette.colors.grey_100}`,
  paddingBottom: theme.spacing(1),
}));

export const CommentContentRow = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
}));

export const HiddenFileInput = styled('input')({
  display: 'none',
});

export const CommentActionsRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1),
  marginLeft: theme.spacing(1),
}));

export const CommentTimestamp = styled(Box)(({ theme }) => ({
  fontSize: rem(10),
  color: theme.palette.text.secondary,
  marginTop: theme.spacing(0.5),
}));

export const ButtonActionsRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1),
  marginTop: theme.spacing(1),
  justifyContent: 'flex-end',
}));

export const NewCommentBox = styled(Box)(({ theme }) => ({
  marginTop: theme.spacing(1),
}));

export const NewCommentTrigger = styled('button')(({ theme }) => ({
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  padding: theme.spacing(1, 1.5),
  fontSize: rem(12),
  fontFamily: 'inherit',
  textAlign: 'left',
  color: theme.palette.text.secondary,
  backgroundColor: theme.palette.colors.white,
  border: `1px solid ${theme.palette.colors.grey_200}`,
  borderRadius: theme.spacing(0.5),
  cursor: 'pointer',
  transition: 'border-color 0.2s ease',
  '& svg': {
    fontSize: rem(18),
    color: theme.palette.primary.main,
  },
  '&:hover, &:focus-visible': {
    borderColor: theme.palette.primary.main,
    outline: 'none',
  },
}));

// Additional Information Section Styles

// Documents Tab Styles
export const DocumentsGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: theme.spacing(2),
}));

export const DocumentCard = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing(1.5),
  backgroundColor: theme.palette.colors.white,
  borderRadius: theme.spacing(1),
  border: `1px solid ${theme.palette.colors.grey_200}`,
  transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    boxShadow: `0 4px 12px ${floowColors.shadow.md}`,
  },
}));

export const DocumentPreview = styled(Box)(({ theme }) => ({
  marginBottom: theme.spacing(1.5),
}));

export const DocumentCardHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  gap: theme.spacing(1.5),
  marginBottom: theme.spacing(1.5),
}));

export const DocumentIcon = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isInvoice',
})<{ isInvoice?: boolean }>(({ theme, isInvoice }) => ({
  width: rem(40),
  height: rem(40),
  borderRadius: theme.spacing(1),
  backgroundColor: isInvoice ? '#E8F5E9' : '#FEF3ED',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  '& svg': {
    color: isInvoice ? '#2E7D32' : 'inherit',
  },
}));

export const DocumentInfo = styled(Box)(() => ({
  flex: 1,
  minWidth: 0,
}));

export const DocumentName = styled(Typography)(({ theme }) => ({
  fontSize: rem(14),
  fontWeight: theme.typography.fontWeightSemiBold,
  color: theme.palette.text.primary,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  marginBottom: rem(2),
}));

export const DocumentMeta = styled(Typography)(({ theme }) => ({
  fontSize: rem(12),
  color: theme.palette.text.secondary,
}));

export const DocumentStepBadge = styled(Box)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  padding: `${rem(4)} ${rem(8)}`,
  borderRadius: rem(4),
  backgroundColor: theme.palette.colors.grey_100,
  fontSize: rem(11),
  fontWeight: theme.typography.fontWeightMedium,
  color: theme.palette.text.secondary,
  marginTop: theme.spacing(1),
}));

export const DocumentCardActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-start',
  gap: theme.spacing(1),
  marginTop: 'auto',
  paddingTop: theme.spacing(1.5),
  borderTop: `1px solid ${theme.palette.colors.grey_100}`,
}));

export const DocumentsEmptyState = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing(6),
  textAlign: 'center',
  gridColumn: '1 / -1',
}));

export const DocumentsEmptyIcon = styled(Box)(({ theme }) => ({
  width: rem(64),
  height: rem(64),
  borderRadius: '50%',
  backgroundColor: theme.palette.colors.grey_100,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: theme.spacing(2),
  color: theme.palette.text.secondary,
  '& svg': {
    fontSize: rem(32),
  },
}));

export const DocumentsEmptyText = styled(Typography)(({ theme }) => ({
  fontSize: rem(14),
  color: theme.palette.text.secondary,
  marginBottom: theme.spacing(0.5),
}));

export const DocumentsTabContainer = styled(Box)(() => ({}));
export const AttachmentsSection = styled(Box)(() => ({}));

// ── Documents Tab: New Design Components ──

export const DocPageTitle = styled('h2')(({ theme }) => ({
  fontSize: rem(22),
  fontWeight: theme.typography.fontWeightBold,
  color: theme.palette.text.primary,
  margin: 0,
  marginBottom: theme.spacing(0.5),
}));

export const DocPageSubtitle = styled(Typography)(({ theme }) => ({
  fontSize: rem(14),
  color: theme.palette.text.secondary,
  margin: 0,
  marginBottom: theme.spacing(2.5),
}));

export const DocTabsRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  marginBottom: theme.spacing(3),
  flexWrap: 'wrap',
}));

interface DocTabButtonProps {
  active?: boolean;
}

export const DocTabButton = styled('button', {
  shouldForwardProp: (prop) => prop !== 'active',
})<DocTabButtonProps>(({ theme, active }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: rem(6),
  padding: `${rem(7)} ${rem(14)}`,
  border: `1px solid ${active ? floowColors.dark.primary : theme.palette.colors.grey_300}`,
  borderRadius: rem(8),
  backgroundColor: active ? floowColors.dark.primary : theme.palette.colors.white,
  color: active ? floowColors.white : theme.palette.text.primary,
  fontSize: rem(14),
  fontWeight: active ? Bold._600 : Bold._500,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
  '&:hover': {
    borderColor: active ? floowColors.dark.primary : theme.palette.colors.grey_400,
    backgroundColor: active ? floowColors.dark.secondary : theme.palette.colors.grey_50,
  },
}));

export const DocTabCount = styled('span', {
  shouldForwardProp: (prop) => prop !== 'active',
})<DocTabButtonProps>(({ active }) => ({
  fontSize: rem(13),
  fontWeight: Bold._500,
  color: active ? 'rgba(255,255,255,0.7)' : floowColors.grey[500],
}));

export const DocSectionLabel = styled(Typography)(({ theme }) => ({
  fontSize: rem(12),
  fontWeight: theme.typography.fontWeightSemiBold,
  color: theme.palette.text.secondary,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: theme.spacing(2),
}));

export const DocInvoiceAmount = styled(Typography)(({ theme }) => ({
  fontSize: rem(22),
  fontWeight: theme.typography.fontWeightBold,
  color: theme.palette.text.primary,
  margin: `${theme.spacing(1.5)} 0 ${theme.spacing(1)} 0`,
  lineHeight: 1.2,
}));

interface DocCardActionButtonProps {
  danger?: boolean;
}

export const DocCardActionButton = styled('button', {
  shouldForwardProp: (prop) => prop !== 'danger',
})<DocCardActionButtonProps>(({ theme, danger }) => ({
  flex: 1,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: rem(6),
  padding: `${rem(7)} ${rem(10)}`,
  border: `1px solid ${danger ? theme.palette.error.light : theme.palette.colors.grey_300}`,
  borderRadius: rem(8),
  backgroundColor: theme.palette.colors.white,
  color: danger ? theme.palette.error.main : theme.palette.text.primary,
  fontSize: rem(13),
  fontWeight: Bold._500,
  cursor: 'pointer',
  transition: 'border-color 0.2s ease, background-color 0.2s ease',
  '&:hover': {
    borderColor: danger ? theme.palette.error.main : theme.palette.colors.grey_400,
    backgroundColor: danger ? '#fff5f5' : theme.palette.colors.grey_50,
  },
  '&:disabled': {
    opacity: 0.45,
    cursor: 'not-allowed',
  },
  '& svg': {
    fontSize: rem(14),
  },
}));











// Step Name Edit Styles
export const StepTitleContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(0.5),
  fontWeight: theme.typography.fontWeightSemiBold,
  fontSize: rem(14),
  color: theme.palette.text.primary,
  marginBottom: rem(2),
}));

export const StepTitleText = styled('span')(() => ({
  cursor: 'pointer',
  '&:hover': {
    textDecoration: 'underline',
  },
}));


export const ActivityChatContainer = styled(Box)(({ theme }) => ({
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  border: `1px solid ${theme.palette.colors.grey_200}`,
  borderRadius: theme.spacing(1),
  overflow: 'hidden',
  backgroundColor: floowColors.grey[50],
  minHeight: rem(500),
}));

export const ActivityChatHeader = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1.5, 2),
  backgroundColor: theme.palette.colors.white,
  borderBottom: `1px solid ${theme.palette.colors.grey_200}`,
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

export const ActivityChatHeaderTitle = styled('span')(({ theme }) => ({
  fontSize: rem(14),
  fontWeight: theme.typography.fontWeightSemiBold,
  color: theme.palette.text.primary,
}));

export const ActivityFeed = styled(Box)(({ theme }) => ({
  flex: 1,
  overflowY: 'auto',
  padding: theme.spacing(2),
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1.5),
  minHeight: rem(350),
  maxHeight: rem(450),
}));

export const ActivityFeedEmpty = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
  gap: theme.spacing(1),
  padding: theme.spacing(6, 0),
  color: theme.palette.text.secondary,
  fontSize: rem(14),
}));

export const ActivityMessageRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(1.5),
  alignItems: 'flex-start',
}));

export const ActivityAvatar = styled(Box)(({ theme }) => ({
  width: rem(34),
  height: rem(34),
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.colors.white,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: rem(11),
  fontWeight: theme.typography.fontWeightBold,
  flexShrink: 0,
}));

export const ActivityMessageContent = styled(Box)(() => ({
  flex: 1,
  maxWidth: 'calc(100% - 46px)',
}));

export const ActivityTypeBadge = styled(Box)(() => ({
  display: 'inline-block',
  padding: `${rem(2)} ${rem(8)}`,
  borderRadius: rem(4),
  fontSize: rem(10),
  fontWeight: Bold._700,
  letterSpacing: '0.5px',
  marginBottom: rem(4),
  textTransform: 'uppercase' as const,
}));

export const ActivityBubble = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.colors.white,
  border: `1px solid ${theme.palette.colors.grey_200}`,
  borderRadius: `0 ${rem(8)} ${rem(8)} ${rem(8)}`,
  padding: theme.spacing(1, 1.5),
  fontSize: rem(13),
  color: theme.palette.text.primary,
  lineHeight: 1.6,
  wordBreak: 'break-word',
  whiteSpace: 'pre-wrap',
}));

export const ActivityBubbleHtml = styled(Box)(() => ({
  whiteSpace: 'pre-wrap',
  '& p': { margin: 0 },
  '& ul, & ol': { margin: `${rem(4)} 0`, paddingLeft: rem(20) },
  '& strong': { fontWeight: Bold._700 },
  '& em': { fontStyle: 'italic' },
  '& u': { textDecoration: 'underline' },
}));

export const ActivityAttachmentRow = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

export const ActivityAttachmentName = styled(Box)(() => ({
  flex: 1,
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  fontSize: rem(13),
}));

export const ActivityTimestamp = styled(Box)(({ theme }) => ({
  fontSize: rem(11),
  color: theme.palette.text.secondary,
  marginTop: rem(4),
  paddingLeft: rem(2),
}));

export const ActivityInputBar = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1.5, 2),
  borderTop: `1px solid ${theme.palette.colors.grey_200}`,
  backgroundColor: theme.palette.colors.white,
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1.5),
  flexWrap: 'wrap',
}));








export const JobDetailsViewCenter = styled(Box)(() => ({
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '400px',
}));

// Invoices Section container that handles margin bottom dynamically
export const InvoicesSection = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'allTab',
})<{ allTab?: boolean }>(({ theme, allTab }) => ({
  marginBottom: allTab ? theme.spacing(4) : 0,
}));

// Styled Document Icons with specific branding colors
