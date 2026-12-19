import type { ITableColumn } from '../../../../components/UI/Table/ITable';

export interface AssetArchiveRow {
  id: number;
  assetRef?: number;
  name: string;
  assetTag?: string;
  serialNumber?: string;
  purchasePrice?: number;
  purchaseDate?: string;
  archivedAt?: string;
}

/**
 * Asset archive table columns configuration
 */
export const getAssetArchiveColumns = (
  formatCurrency: (val?: number | null) => string
): ITableColumn<AssetArchiveRow>[] => [
  {
    id: 'id',
    label: 'Asset ID',
    accessor: 'assetRef',
    sortable: true,
    width: 'auto',
    render: (row) => row.assetRef ?? row.id,
  },
  {
    id: 'name',
    label: 'Asset Name',
    accessor: 'name',
    sortable: true,
    width: 'auto',
  },
  {
    id: 'assetTag',
    label: 'Asset Tag',
    accessor: 'assetTag',
    sortable: true,
    width: 'auto',
    render: (row) => row.assetTag || '-',
  },
  {
    id: 'serialNumber',
    label: 'Serial Number',
    accessor: 'serialNumber',
    sortable: true,
    width: 'auto',
    render: (row) => row.serialNumber || '-',
  },
  {
    id: 'purchasePrice',
    label: 'Purchase Price',
    accessor: 'purchasePrice',
    sortable: true,
    width: 'auto',
    render: (row) => (row.purchasePrice ? formatCurrency(row.purchasePrice) : '-'),
  },
  {
    id: 'purchaseDate',
    label: 'Purchase Date',
    accessor: 'purchaseDate',
    sortable: true,
    width: 'auto',
    render: (row) => (row.purchaseDate ? new Date(row.purchaseDate).toLocaleDateString() : '-'),
  },
  {
    id: 'archivedAt',
    label: 'Archived Date',
    accessor: 'archivedAt',
    sortable: true,
    width: 'auto',
    render: (row) => (row.archivedAt ? new Date(row.archivedAt).toLocaleDateString() : '-'),
  },
];
