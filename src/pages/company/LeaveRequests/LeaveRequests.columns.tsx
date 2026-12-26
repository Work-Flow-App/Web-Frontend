import { shortDate } from '../../../utils/shortDate';
import type { ITableColumn } from '../../../components/UI/Table/ITable';
import { WhoDid } from '../../../components/UI/WhoDid';
import { Badge } from '../../../components/UI/Badge';
import type { BadgeVariant } from '../../../components/UI/Badge/Badge.types';
import { LEAVE_TYPE_OPTIONS } from '../../../services/api';
import type { LeaveRequestResponse } from '../../../services/api';

export interface LeaveRequestTableRow {
  id: number;
  workerName: string;
  type: LeaveRequestResponse['leaveType'];
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveRequestResponse['status'];
  raw: LeaveRequestResponse;
}

const LEAVE_STATUS_VARIANT: Record<LeaveRequestResponse['status'], BadgeVariant> = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'error',
  CANCELLED: 'default',
};

const typeLabel = (value: LeaveRequestResponse['leaveType']) =>
  LEAVE_TYPE_OPTIONS.find((opt) => opt.value === value)?.label || value;

export const createLeaveRequestColumns = (): ITableColumn<LeaveRequestTableRow>[] => [
  {
    id: 'workerName',
    label: 'Worker',
    accessor: 'workerName',
    sortable: true,
    width: 'auto',
  },
  {
    id: 'type',
    label: 'Type',
    width: 'auto',
    render: (row) => typeLabel(row.type),
  },
  {
    id: 'startDate',
    label: 'Start Date',
    accessor: 'startDate',
    sortable: true,
    width: 'auto',
    render: (row) => shortDate(row.startDate),
  },
  {
    id: 'endDate',
    label: 'End Date',
    accessor: 'endDate',
    sortable: true,
    width: 'auto',
    render: (row) => shortDate(row.endDate),
  },
  {
    id: 'reason',
    label: 'Reason',
    accessor: 'reason',
    width: 'auto',
  },
  {
    id: 'status',
    label: 'Status',
    width: 'auto',
    render: (row) => (
      <>
        <Badge variant={LEAVE_STATUS_VARIANT[row.status] ?? 'default'} size="small">
          {row.status}
        </Badge>
        <WhoDid did="by" username={row.raw.decisionByUsername} on={row.raw.decisionAt} />
      </>
    ),
  },
];

export const mapLeaveRequestToRow = (req: LeaveRequestResponse): LeaveRequestTableRow => ({
  id: req.id,
  workerName: req.workerName || `Worker #${req.workerId}`,
  type: req.leaveType,
  startDate: req.startDate,
  endDate: req.endDate,
  reason: req.reason || '-',
  status: req.status,
  raw: req,
});
