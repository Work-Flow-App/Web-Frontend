import { styled, alpha } from '@mui/material/styles';
import { Box, ButtonBase, TableContainer, Table, TableHead, TableBody, TableRow, TableCell } from '@mui/material';
import { rem } from '../Typography/utility';
import type { IStyledTableProps, IStyledTableCellProps, IStyledCheckboxProps, IStyledStatusPillProps } from './ITable';

export const HeaderActionsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(2),
  alignItems: 'center',
}));

export const IndependentActionsContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'flex-end',
  width: '100%',
  marginBottom: theme.spacing(1.5),
}));

export const TableWrapper = styled(Box)<IStyledTableProps>(({ width }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '1rem',
  width: width || '100%',
  maxWidth: '100%',
  margin: '0 auto',
  containerType: 'inline-size',
  containerName: 'table',
}));

/** The table goes by the room it gets, not by the screen: next to the open menu a laptop has less than a tablet */
const tight = (pixels: number) => `@container table (max-width: ${pixels}px)`;
interface ITight {
  $cardsBelow: number;
}
const notCardsBelow = { shouldForwardProp: (prop: PropertyKey) => prop !== '$cardsBelow' };

export const StyledTableContainer = styled(TableContainer, notCardsBelow)<ITight>(({ theme, $cardsBelow }) => ({
  background: theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.colors.white,
  borderRadius: 0,
  boxShadow: 'none',
  border: 'none',
  overflow: 'auto',
  position: 'relative',
  maxHeight: 'calc(100vh - 17.5rem)',
  [tight($cardsBelow)]: {
    display: 'none',
    '&.mobile-show-table': {
      display: 'block',
    },
  },

  '&::-webkit-scrollbar': {
    width: '0.5rem',
    height: '0.5rem',
  },

  '&::-webkit-scrollbar-track': {
    background: theme.palette.colors.grey_100,
  },

  '&::-webkit-scrollbar-thumb': {
    background: theme.palette.colors.grey_300,
    borderRadius: '0.25rem',

    '&:hover': {
      background: theme.palette.colors.grey_400,
    },
  },
}));

export const StyledTable = styled(Table)(({ theme }) => ({
  width: '100%',
  borderCollapse: 'collapse',
  background: theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.colors.white,
  position: 'relative',
  tableLayout: 'auto',
}));

export const StyledTableHead = styled(TableHead)(({ theme }) => ({
  background: theme.palette.mode === 'dark' ? theme.palette.colors.grey_200 : theme.palette.colors.grey_50,
  borderBottom: `1px solid ${theme.palette.mode === 'dark' ? theme.palette.colors.grey_300 : theme.palette.colors.grey_100}`,
  display: 'table-header-group',
  position: 'sticky',
  top: 0,
  zIndex: 3,
}));

export const StyledTableBody = styled(TableBody)(({ theme }) => ({
  background: theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.colors.white,
  display: 'table-row-group',
}));


export const StyledTableRow = styled(TableRow)(({ theme }) => {
  const isDark = theme.palette.mode === 'dark';
  // Use theme's primary/brand color if available, falling back to blue tint that matches surrounding UI
  const highlightColor = isDark ? 'rgba(33, 150, 243, 0.08)' : 'rgba(33, 150, 243, 0.03)';
  const highlightHoverColor = isDark ? 'rgba(33, 150, 243, 0.12)' : 'rgba(33, 150, 243, 0.06)';

  return {
    borderBottom: `1px solid ${isDark ? theme.palette.colors.grey_200 : theme.palette.colors.grey_100}`,
    transition: 'background 0.2s ease',
    background: isDark ? theme.palette.background.paper : theme.palette.colors.white,
    display: 'table-row',
    width: '100%',

    '&.highlighted-row': {
      background: `${highlightColor} !important`,
      '& td': {
        background: `${highlightColor} !important`,
      },
    },

    '&:last-child': {
      borderBottom: 'none',
    },

    '&:hover': {
      background: isDark ? theme.palette.colors.grey_50 : theme.palette.colors.grey_50,
      '&.highlighted-row': {
        background: `${highlightHoverColor} !important`,
        '& td': {
          background: `${highlightHoverColor} !important`,
        },
      },
    },
  };
});

export const StyledHeaderCell = styled(TableCell, {
  shouldForwardProp: (prop) => prop !== 'sortable',
})<IStyledTableCellProps>(
  ({ theme, width, align, sortable }) => {
    const isDark = theme.palette.mode === 'dark';
    const headerBg = isDark ? theme.palette.colors.grey_200 : theme.palette.colors.grey_50;
    const headerHoverBg = isDark ? theme.palette.colors.grey_300 : theme.palette.colors.grey_100;

    return {
      display: 'table-cell',
      padding: '0.625rem 1.25rem', // 10px 20px
      fontSize: '0.875rem', // 14px
      fontWeight: 600,
      fontFamily: 'Inter, sans-serif',
      color: theme.palette.colors.grey_600,
      textAlign: align || 'left',
      width: width || 'auto',
      whiteSpace: 'nowrap',
      borderBottom: 'none',
      cursor: sortable ? 'pointer' : 'default',
      userSelect: 'none',
      boxSizing: 'border-box',
      verticalAlign: 'middle',
      background: headerBg,

      '&:hover': {
        background: sortable ? headerHoverBg : headerBg,
      },

      '&:first-of-type': {
        position: 'sticky',
        left: 0,
        zIndex: 5,
        background: headerBg,

        '&::after': {
          content: '""',
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: '1px',
          background: isDark ? theme.palette.colors.grey_300 : theme.palette.colors.grey_100,
        },
      },
    };
  }
);

export const StyledTableCell = styled(TableCell)<IStyledTableCellProps>(
  ({ theme, width, align }) => ({
    display: 'table-cell',
    padding: '0.625rem 1.25rem', // 10px 20px
    fontSize: '0.875rem', // 14px
    fontWeight: 400,
    fontFamily: 'Inter, sans-serif',
    color: theme.palette.colors.grey_800,
    textAlign: align || 'left',
    width: width || 'auto',
    borderBottom: 'none',
    boxSizing: 'border-box',
    verticalAlign: 'middle',
  })
);

export const HeaderContent = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '0.5rem',
  justifyContent: 'flex-start',
}));

export const CheckboxCell = styled(TableCell)(() => ({
  display: 'table-cell',
  padding: '0.625rem 1.25rem', // 10px 20px
  width: '3rem', // 48px
  borderBottom: 'none',
  boxSizing: 'border-box',
  verticalAlign: 'middle',
}));

export const ActionsCell = styled(TableCell)(({ theme }) => ({
  display: 'table-cell',
  padding: '0.625rem 1.25rem', // 10px 20px
  fontSize: '0.875rem', // 14px
  fontWeight: 600,
  fontFamily: 'Inter, sans-serif',
  color: theme.palette.colors.grey_600,
  width: '6rem', // 96px
  textAlign: 'center',
  borderBottom: 'none',
  boxSizing: 'border-box',
  whiteSpace: 'nowrap',
  verticalAlign: 'middle',
}));

export const CustomCheckbox = styled(Box, {
  shouldForwardProp: (prop) => !['checked', 'indeterminate'].includes(prop as string),
})<IStyledCheckboxProps>(
  ({ theme, checked, indeterminate }) => ({
    width: '1.25rem', // 20px
    height: '1.25rem', // 20px
    border: `1.5px solid ${checked || indeterminate ? theme.palette.colors.black : theme.palette.colors.grey_300}`,
    borderRadius: '0.25rem', // 4px
    background: checked || indeterminate ? theme.palette.colors.black : theme.palette.colors.white,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease',
    position: 'relative',

    '&:hover': {
      borderColor: theme.palette.colors.black,
      background: checked || indeterminate ? theme.palette.colors.black : theme.palette.colors.grey_50,
    },

    '&::after': {
      content: checked ? '""' : 'none',
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: '0.25rem',
      height: '0.5rem',
      border: `solid ${theme.palette.colors.white}`,
      borderWidth: '0 2px 2px 0',
      transform: 'translate(-50%, -65%) rotate(45deg)',
    },

    '&::before': {
      content: indeterminate && !checked ? '""' : 'none',
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: '0.625rem',
      height: '2px',
      background: theme.palette.colors.white,
      transform: 'translate(-50%, -50%)',
    },
  })
);

export const StatusPill = styled(Box)<IStyledStatusPillProps>(({ theme, status }) => {
  const statusStyles = {
    active: {
      background: theme.palette.success.light,
      border: `1px solid ${theme.palette.success.main}`,
      color: theme.palette.success.main,
    },
    deactivated: {
      background: theme.palette.colors.grey_50,
      border: `1px solid ${theme.palette.colors.grey_400}`,
      color: theme.palette.colors.grey_600,
    },
    pending: {
      background: theme.palette.warning.light,
      border: `1px solid ${theme.palette.warning.main}`,
      color: theme.palette.warning.main,
    },
  };

  const style = statusStyles[status] || statusStyles.active;

  return {
    display: 'inline-flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: '0.25rem 1.5rem', // 4px 24px
    minWidth: '5.5625rem', // 89px
    height: '1.75rem', // 28px
    background: style.background,
    border: style.border,
    borderRadius: '0.25rem', // 4px
    fontSize: '0.875rem', // 14px
    fontWeight: 500,
    fontFamily: 'Inter, sans-serif',
    color: style.color,
    textTransform: 'capitalize',
    whiteSpace: 'nowrap',
  };
});

export const ActionButton = styled(ButtonBase)(({ theme }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '2rem', // 32px
  height: '2rem', // 32px
  borderRadius: '0.25rem', // 4px
  cursor: 'pointer',
  transition: 'background 0.2s ease',
  fontFamily: 'Inter, sans-serif',
  fontSize: '0.75rem', // 12px
  fontWeight: 400,

  '&:hover': {
    background: theme.palette.colors.grey_100,
  },

  '&:active': {
    background: theme.palette.colors.grey_200,
  },

  '@media (pointer: coarse)': { width: rem(44), height: rem(44) },
}));

export const EmptyState = styled(Box)(({ theme }) => ({
  color: theme.palette.colors.grey_400,
  fontSize: '0.875rem', // 14px
  fontFamily: 'Inter, sans-serif',
}));

export const LoadingOverlay = styled(Box)(({ theme }) => ({
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: alpha(theme.palette.background.paper, 0.8),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10,
}));

export const AvatarCell = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
}));

export const Avatar = styled(Box)(({ theme }) => ({
  flexShrink: 0,
  width: '2rem', // 32px
  height: '2rem', // 32px
  borderRadius: '50%',
  background: theme.palette.colors.grey_100,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '0.75rem', // 12px
  fontWeight: 600,
  color: theme.palette.colors.grey_600,
  fontFamily: 'Inter, sans-serif',
  textTransform: 'uppercase',
}));

export const MemberInfo = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.125rem',
}));

export const MemberName = styled(Box)(({ theme }) => ({
  '.card-title &': { fontSize: '1rem', fontWeight: 700 },
  fontSize: '0.875rem', // 14px
  fontWeight: 500,
  color: theme.palette.colors.grey_800,
  fontFamily: 'Inter, sans-serif',
}));

export const MemberEmail = styled(Box)(({ theme }) => ({
  fontSize: '0.8125rem', // 13px
  fontWeight: 400,
  color: theme.palette.colors.grey_500,
  fontFamily: 'Inter, sans-serif',
}));

export const DateText = styled(Box)(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.125rem',
}));

export const DateMain = styled(Box)(({ theme }) => ({
  fontSize: '0.875rem', // 14px
  fontWeight: 400,
  color: theme.palette.colors.grey_800,
  fontFamily: 'Inter, sans-serif',
}));

export const DateSub = styled(Box)(({ theme }) => ({
  fontSize: '0.75rem', // 12px
  fontWeight: 400,
  color: theme.palette.colors.grey_500,
  fontFamily: 'Inter, sans-serif',
}));

export const MobileResponsiveCardsContainer = styled(Box, notCardsBelow)<ITight>(({ $cardsBelow }) => ({
  display: 'none',
  width: '100%',
  gap: rem(12),
  gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${rem(290)}), 1fr))`,
  // A loader or a message takes the whole width
  '& > :only-child': { gridColumn: '1 / -1' },
  [tight($cardsBelow)]: {
    '&.mobile-show-card': { display: 'grid' },
  },
}));

export const ToggleViewWrapper = styled(Box, notCardsBelow)<ITight>(({ $cardsBelow }) => ({
  display: 'none',
  width: '100%',
  justifyContent: 'flex-end',
  [tight($cardsBelow)]: {
    display: 'flex',
  },
}));
