import React from 'react';
import type { ITableAction, ITableRow, ITableColumn } from '../../ITable';
import { useDataRow } from '../../context';
import { CustomCheckbox, ActionButton } from '../../Table.styles';
import { MoreOptionsIcon } from '../../icons';
import { ActionsMenu } from '../ActionsMenu';
import * as S from './MobileResponsive.styles';

interface IMobileResponsiveProps<T = ITableRow> {
  row: T;
  columns: ITableColumn<T>[];
  selectable?: boolean;
  showActions?: boolean;
  actions?: ITableAction<T>[];
  renderActions?: (row: T) => React.ReactNode;
  onActionClick?: (row: T, event: React.MouseEvent) => void;
  onRowClick?: (row: T) => void;
  highlightedRowId?: string | number;
  showViewButton?: boolean;
}

const cell = <T extends ITableRow>(row: T, column: ITableColumn<T>): React.ReactNode =>
  column.render ? column.render(row) : column.accessor ? row[column.accessor] : null;

/** Lines with nothing in them only make the card longer */
const isBlank = <T extends ITableRow>(row: T, column: ITableColumn<T>) => {
  const said = column.accessor ? row[column.accessor] : cell(row, column);
  return said === null || said === undefined || ['', '-', '—'].includes(String(said).trim());
};

/** One row as a card, for screens too narrow for the table. */
const MobileResponsive = <T extends ITableRow = ITableRow>({
  row,
  columns,
  selectable = false,
  showActions = false,
  actions,
  renderActions,
  onActionClick,
  onRowClick,
  highlightedRowId,
  showViewButton = true,
}: IMobileResponsiveProps<T>) => {
  const { selectedRows, toggleRowSelection } = useDataRow();

  const heading = columns.find((column) => column.title) ?? columns[0];
  const status = columns.find((column) => column.id === 'status');
  const lines = columns.filter((column) => column !== heading && column !== status && !isBlank(row, column));

  const handleCardClick = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest('button, a, input, [role="button"]')) return;
    if (onRowClick) onRowClick(row);
    else if (selectable) toggleRowSelection(row.id);
  };

  return (
    <S.CardContainer onClick={handleCardClick} className={row.id === highlightedRowId ? 'highlighted-row' : ''}>
      <S.CardHeader>
        {selectable && (
          <S.Tick
            role="checkbox"
            aria-checked={selectedRows.includes(row.id)}
            aria-label="Choose"
            onClick={(event) => {
              event.stopPropagation();
              toggleRowSelection(row.id);
            }}
          >
            <CustomCheckbox checked={selectedRows.includes(row.id)} />
          </S.Tick>
        )}
        <S.CardTitle className="card-title">{heading && cell(row, heading)}</S.CardTitle>
        {status && <S.CardStatus>{cell(row, status)}</S.CardStatus>}
        {showActions && (
          <S.CardActions>
            {actions && actions.length > 0 ? (
              <ActionsMenu row={row} actions={actions} />
            ) : renderActions ? (
              renderActions(row)
            ) : (
              <ActionButton
                onClick={(event) => {
                  event.stopPropagation();
                  onActionClick?.(row, event);
                }}
              >
                <MoreOptionsIcon />
              </ActionButton>
            )}
          </S.CardActions>
        )}
      </S.CardHeader>

      {lines.length > 0 && (
        <S.Lines>
          {lines.map((column) => (
            <S.Line key={column.id}>
              <dt>{column.label}</dt>
              <dd>{cell(row, column)}</dd>
            </S.Line>
          ))}
        </S.Lines>
      )}

      {showViewButton && onRowClick && (
        <S.ViewButton
          onClick={(event) => {
            event.stopPropagation();
            onRowClick(row);
          }}
        >
          View
        </S.ViewButton>
      )}
    </S.CardContainer>
  );
};

export default MobileResponsive;
