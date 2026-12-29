import { shortDate } from '../../utils/shortDate';
import type { ITableColumn } from '../../components/UI/Table/ITable';
import { StatusBadge } from './InvitationsPage.styles';
import type { Theme } from '@mui/material/styles';

export interface InvitationTableRow {
  id: number;
  invitationId: number;
  email: string;
  status: 'PENDING' | 'ACCEPTED' | 'EXPIRED';
  createdAt: string;
  expiresAt: string | null;
  usedAt: string | null;
}

export const getStatusColor = (status: string, theme: Theme): string => {
  switch (status) {
    case 'PENDING':
      return theme.palette.colors.invitation_pending;
    case 'ACCEPTED':
      return theme.palette.colors.invitation_accepted;
    case 'EXPIRED':
      return theme.palette.colors.invitation_expired;
    default:
      return theme.palette.colors.invitation_expired;
  }
};

export const createInvitationColumns = (theme: Theme): ITableColumn<InvitationTableRow>[] => [
  {
    id: 'email',
    label: 'Email',
    accessor: 'email',
    sortable: true,
  },
  {
    id: 'status',
    label: 'Status',
    accessor: 'status',
    sortable: true,
    render: (row) => (
      <StatusBadge color={getStatusColor(row.status, theme)}>
        {row.status}
      </StatusBadge>
    ),
  },
  {
    id: 'createdAt',
    label: 'Sent',
    accessor: 'createdAt',
    sortable: true,
    render: (row) => shortDate(row.createdAt),
  },
  {
    id: 'expiresAt',
    label: 'Expires',
    accessor: 'expiresAt',
    sortable: true,
    render: (row) => shortDate(row.expiresAt),
  },
  {
    id: 'usedAt',
    label: 'Accepted',
    accessor: 'usedAt',
    sortable: true,
    render: (row) =>
      shortDate(row.usedAt),
  },
];
