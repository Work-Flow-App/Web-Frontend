import React, { useMemo } from 'react';
import { useTheme } from '@mui/material/styles';
import type { IDataTableBody } from './IDataTableBody';
import type { ITableRow } from '../../ITable';
import { useDataRow, useDataColumn, usePagination } from '../../context';
import { Loader } from '../../../Loader';
import { LoadFailed } from '../../../LoadFailed';
import {
  StyledTableRow,
  StyledTableCell,
  CheckboxCell,
  ActionsCell,
  CustomCheckbox,
  ActionButton,
  EmptyState,
  LoadingOverlay,
} from '../../Table.styles';
import { MoreOptionsIcon } from '../../icons';
import { ActionsMenu } from '../ActionsMenu';
import {
  getCheckboxCellStickyStyles,
  getCheckboxCellDefaultStyles,
  getFirstColumnStickyStyles,
  getActionsCellStickyStyles,
  getActionsCellDefaultStyles,
  getLoadingCellStyles,
  getEmptyCellStyles,
  getStyledTableRowStyles,
} from './DataTableBody.styles';

/**
 * DataTableBody component for rendering table data rows
 *
 * @component
 * @example
 * ```tsx
 * <DataTableBody
 *   selectable
 *   showActions
 *   renderActions={(row) => <ActionMenu row={row} />}
 * />
 * ```
 */
const DataTableBody = <T extends ITableRow = ITableRow>({
  selectable = false,
  showActions = false,
  actions,
  renderActions,
  onActionClick,
  onRowClick,
  loading = false,
  failed = false,
  emptyMessage = 'No data available',
  enableStickyLeft = false,
  enableStickyRight = false,
  highlightedRowId,
}: IDataTableBody<T>) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const bodyBg = isDark ? theme.palette.background.paper : theme.palette.colors.white;
  const bodyHoverBg = isDark ? theme.palette.colors.grey_50 : theme.palette.colors.grey_50;
  const borderColor = isDark ? theme.palette.colors.grey_200 : theme.palette.colors.grey_100;
  const { filteredRows, selectedRows, toggleRowSelection } = useDataRow();
  const { columns } = useDataColumn();
  const { currentPage, rowsPerPage } = usePagination();

  // Paginate the filtered rows
  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    // The context keeps rows of every table, so it does not know this table's row type
    return filteredRows.slice(startIndex, endIndex) as T[];
  }, [filteredRows, currentPage, rowsPerPage]);

  const handleRowClick = (row: T, event: React.MouseEvent) => {
    // Don't trigger row click when clicking on checkboxes, action buttons, or interactive elements
    const target = event.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input[type="checkbox"]') ||
      target.closest('a') ||
      target.closest('[role="button"]')
    ) {
      return;
    }

    if (onRowClick) {
      onRowClick(row);
    } else if (selectable) {
      toggleRowSelection(row.id);
    }
  };

  const handleActionClick = (row: T, event: React.MouseEvent) => {
    event.stopPropagation();
    if (onActionClick) {
      onActionClick(row, event);
    }
  };

  // Split columns for sticky left: first column goes to sticky left, rest to center
  const firstColumn = columns.length > 0 ? columns[0] : null;
  const remainingColumns = columns.length > 1 ? columns.slice(1) : [];

  // Calculate total columns for colspan
  const totalColumns = columns.length + (selectable ? 1 : 0) + (showActions ? 1 : 0);

  // Show loading state
  if (loading && paginatedRows.length === 0) {
    return (
      <StyledTableRow>
        <StyledTableCell colSpan={totalColumns} sx={getLoadingCellStyles()}>
          <LoadingOverlay>
            <Loader size={40} centered={false} />
          </LoadingOverlay>
        </StyledTableCell>
      </StyledTableRow>
    );
  }

  // Show empty state
  if (!loading && paginatedRows.length === 0) {
    return (
      <StyledTableRow>
        <StyledTableCell colSpan={totalColumns} sx={getEmptyCellStyles()}>
          {failed ? <LoadFailed {...failed} /> : <EmptyState>{emptyMessage}</EmptyState>}
        </StyledTableCell>
      </StyledTableRow>
    );
  }

  return (
    <>
      {paginatedRows.map((row) => (
        <StyledTableRow
          key={row.id}
          onClick={(e) => handleRowClick(row, e)}
          title={onRowClick ? 'Click to view details' : undefined}
          sx={getStyledTableRowStyles(!!onRowClick)}
          className={row.id === highlightedRowId ? 'highlighted-row' : ''}
        >
          {enableStickyLeft ? (
            <>
              {/* Sticky Left Section: Checkbox */}
              {selectable && (
                <CheckboxCell
                  onClick={(e) => { e.stopPropagation(); toggleRowSelection(row.id); }}
                  sx={getCheckboxCellStickyStyles(bodyBg, bodyHoverBg)}
                >
                  <CustomCheckbox
                    checked={selectedRows.includes(row.id)}
                  />
                </CheckboxCell>
              )}

              {/* Sticky Left Section: First Column */}
              {firstColumn && (
                <StyledTableCell
                  width={firstColumn.width}
                  align={firstColumn.align}
                  sx={getFirstColumnStickyStyles(bodyBg, bodyHoverBg, borderColor, selectable)}
                >
                  {firstColumn.render
                    ? firstColumn.render(row)
                    : firstColumn.accessor
                      ? String(row[firstColumn.accessor] ?? '')
                      : ''}
                </StyledTableCell>
              )}

              {/* Center Section: Remaining Columns */}
              {remainingColumns.map((column) => (
                <StyledTableCell key={column.id} width={column.width} align={column.align}>
                  {column.render
                    ? column.render(row)
                    : column.accessor
                      ? String(row[column.accessor] ?? '')
                      : ''}
                </StyledTableCell>
              ))}

              {/* Sticky Right Section: Actions */}
              {showActions && (
                <ActionsCell
                  sx={enableStickyRight
                    ? getActionsCellStickyStyles(bodyBg, bodyHoverBg, borderColor)
                    : getActionsCellDefaultStyles(bodyBg, bodyHoverBg)
                  }
                >
                  {actions && actions.length > 0 ? (
                    <ActionsMenu row={row} actions={actions} />
                  ) : renderActions ? (
                    renderActions(row)
                  ) : (
                    <ActionButton onClick={(e) => handleActionClick(row, e)}>
                      <MoreOptionsIcon />
                    </ActionButton>
                  )}
                </ActionsCell>
              )}
            </>
          ) : (
            <>
              {selectable && (
                <CheckboxCell
                  onClick={(e) => { e.stopPropagation(); toggleRowSelection(row.id); }}
                  sx={getCheckboxCellDefaultStyles(bodyBg, bodyHoverBg)}
                >
                  <CustomCheckbox
                    checked={selectedRows.includes(row.id)}
                  />
                </CheckboxCell>
              )}

              {columns.map((column) => (
                <StyledTableCell key={column.id} width={column.width} align={column.align}>
                  {column.render
                    ? column.render(row)
                    : column.accessor
                      ? String(row[column.accessor] ?? '')
                      : ''}
                </StyledTableCell>
              ))}

              {showActions && (
                <ActionsCell
                  sx={enableStickyRight
                    ? getActionsCellStickyStyles(bodyBg, bodyHoverBg, borderColor)
                    : getActionsCellDefaultStyles(bodyBg, bodyHoverBg)
                  }
                >
                  {actions && actions.length > 0 ? (
                    <ActionsMenu row={row} actions={actions} />
                  ) : renderActions ? (
                    renderActions(row)
                  ) : (
                    <ActionButton onClick={(e) => handleActionClick(row, e)}>
                      <MoreOptionsIcon />
                    </ActionButton>
                  )}
                </ActionsCell>
              )}
            </>
          )}
        </StyledTableRow>
      ))}
    </>
  );
};

export default DataTableBody;