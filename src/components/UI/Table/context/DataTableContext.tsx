import React, { createContext, useState, useMemo, useCallback } from 'react';
import type { ITableRow, ITableColumn, ISortConfig } from '../ITable';
import type { 
  IPaginationModalContext, 
  IDataRowsContext, 
  IDataColumnContext, 
  IDataTableContextProviderProps 
} from './IDataTableContext';

// ============================================
// Pagination Context
// ============================================

const PaginationModalContext = createContext<IPaginationModalContext | undefined>(undefined);

// ============================================
// DataRows Context
// ============================================

const DataRowsContext = createContext<IDataRowsContext | undefined>(undefined);

// ============================================
// DataColumn Context
// ============================================

const DataColumnContext = createContext<IDataColumnContext | undefined>(undefined);

// ============================================
// Combined Provider
// ============================================

/** True when any text of the row holds what was typed. Ids and picture links aren't something people search for. */
const rowSays = (row: ITableRow, wanted: string) =>
  Object.entries(row).some(
    ([key, value]) =>
      key !== 'id' && !/url$/i.test(key) && (typeof value === 'string' || typeof value === 'number') && String(value).toLowerCase().includes(wanted)
  );

export const DataTableContextProvider = <T extends ITableRow = ITableRow>({
  children,
  initialData = [],
  initialColumns = [],
  initialRowsPerPage = 10,
  onSelectionChange,
  selectedRows: controlledSelectedRows,
  search = '',
}: IDataTableContextProviderProps<T>) => {
  // Pagination State
  const [chosenPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(initialRowsPerPage);
  const [totalRows, setTotalRows] = useState(initialData.length);

  // DataRows State
  const [rows, setRows] = useState<T[]>(initialData);
  const [selectedRows, setSelectedRows] = useState<(string | number)[]>(controlledSelectedRows || []);
  const [sortConfig, setSortConfig] = useState<ISortConfig | null>(null);

  // Sync rows when initialData changes
  React.useEffect(() => {
    setRows(initialData);
  }, [initialData]);

  // Sync selectedRows from props if controlled
  React.useEffect(() => {
    if (controlledSelectedRows !== undefined) {
      setSelectedRows(controlledSelectedRows);
    }
  }, [controlledSelectedRows]);

  // Notify parent when selection changes
  React.useEffect(() => {
    onSelectionChange?.(selectedRows);
  }, [selectedRows, onSelectionChange]);

  // DataColumn State
  const [columns, setColumns] = useState<ITableColumn<T>[]>(initialColumns);
  const [columnSearchQueries, setColumnSearchQueries] = useState<Record<string, string>>({});

  // Sync columns when initialColumns changes
  React.useEffect(() => {
    setColumns(initialColumns);
  }, [initialColumns]);

  // ============================================
  // Pagination Logic
  // ============================================

  const totalPages = useMemo(() => {
    return Math.ceil(totalRows / rowsPerPage);
  }, [totalRows, rowsPerPage]);

  // A search or a delete can leave fewer pages than the one being looked at
  const currentPage = Math.min(chosenPage, Math.max(totalPages, 1));

  const goToPage = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
      }
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    goToPage(currentPage + 1);
  }, [currentPage, goToPage]);

  const prevPage = useCallback(() => {
    goToPage(currentPage - 1);
  }, [currentPage, goToPage]);

  // ============================================
  // DataRows Logic
  // ============================================

  // Filter rows based on global search and column searches
  const filteredRows = useMemo(() => {
    let filtered = [...rows];

    const wanted = search.trim().toLowerCase();
    if (wanted) filtered = filtered.filter((row) => rowSays(row, wanted));

    // Apply column-specific searches
    Object.entries(columnSearchQueries).forEach(([columnId, query]) => {
      if (query) {
        const column = columns.find((col) => col.id === columnId);
        if (column && column.accessor) {
          const queryLower = query.toLowerCase();
          filtered = filtered.filter((row) => {
            const value = row[column.accessor as keyof T];
            if (value === null || value === undefined) return false;
            return String(value).toLowerCase().includes(queryLower);
          });
        }
      }
    });

    // Apply sorting
    if (sortConfig && sortConfig.direction) {
      const column = columns.find((col) => col.id === sortConfig.columnId);
      if (column && column.accessor) {
        filtered.sort((a, b) => {
          const aValue = a[column.accessor as keyof T];
          const bValue = b[column.accessor as keyof T];

          if (aValue === null || aValue === undefined) return 1;
          if (bValue === null || bValue === undefined) return -1;

          const comparison =
            typeof aValue === 'string' && typeof bValue === 'string'
              ? aValue.localeCompare(bValue, undefined, { numeric: true, sensitivity: 'base' })
              : Number(aValue > bValue) - Number(aValue < bValue);

          return sortConfig.direction === 'asc' ? comparison : -comparison;
        });
      }
    }

    return filtered;
  }, [rows, search, columnSearchQueries, sortConfig, columns]);

  // Update totalRows when filteredRows changes
  React.useEffect(() => {
    setTotalRows(filteredRows.length);
  }, [filteredRows]);

  const toggleRowSelection = useCallback((id: string | number) => {
    setSelectedRows((prev) => {
      if (prev.includes(id)) {
        return prev.filter((rowId) => rowId !== id);
      }
      return [...prev, id];
    });
  }, []);

  const toggleAllRows = useCallback(() => {
    if (selectedRows.length === filteredRows.length && filteredRows.length > 0) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredRows.map((row) => row.id));
    }
  }, [filteredRows, selectedRows.length]);

  const clearSelection = useCallback(() => {
    setSelectedRows([]);
  }, []);

  const isAllSelected = useMemo(() => {
    return filteredRows.length > 0 && selectedRows.length === filteredRows.length;
  }, [filteredRows.length, selectedRows.length]);

  const isIndeterminate = useMemo(() => {
    return selectedRows.length > 0 && selectedRows.length < filteredRows.length;
  }, [filteredRows.length, selectedRows.length]);

  // ============================================
  // DataColumn Logic
  // ============================================

  const setColumnSearchQuery = useCallback((columnId: string, query: string) => {
    setColumnSearchQueries((prev) => ({
      ...prev,
      [columnId]: query,
    }));
  }, []);

  const clearColumnSearchQuery = useCallback((columnId: string) => {
    setColumnSearchQueries((prev) => {
      const updated = { ...prev };
      delete updated[columnId];
      return updated;
    });
  }, []);

  const clearAllColumnSearches = useCallback(() => {
    setColumnSearchQueries({});
  }, []);

  // ============================================
  // Context Values
  // ============================================

  const paginationValue = useMemo<IPaginationModalContext>(
    () => ({
      currentPage,
      totalPages,
      rowsPerPage,
      totalRows,
      setCurrentPage,
      setRowsPerPage,
      setTotalRows,
      goToPage,
      nextPage,
      prevPage,
    }),
    [currentPage, totalPages, rowsPerPage, totalRows, goToPage, nextPage, prevPage]
  );

  const dataRowsValue = useMemo<IDataRowsContext<T>>(
    () => ({
      rows,
      filteredRows,
      selectedRows,
      sortConfig,
      setRows,
      setSelectedRows,
      setSortConfig,
      toggleRowSelection,
      toggleAllRows,
      clearSelection,
      isAllSelected,
      isIndeterminate,
    }),
    [
      rows,
      filteredRows,
      selectedRows,
      sortConfig,
      toggleRowSelection,
      toggleAllRows,
      clearSelection,
      isAllSelected,
      isIndeterminate,
    ]
  );

  const dataColumnValue = useMemo<IDataColumnContext<T>>(
    () => ({
      columns,
      columnSearchQueries,
      setColumns,
      setColumnSearchQuery,
      clearColumnSearchQuery,
      clearAllColumnSearches,
    }),
    [columns, columnSearchQueries, setColumnSearchQuery, clearColumnSearchQuery, clearAllColumnSearches]
  );

  return (
    <PaginationModalContext.Provider value={paginationValue}>
      <DataRowsContext.Provider value={dataRowsValue as unknown as IDataRowsContext}>
        <DataColumnContext.Provider value={dataColumnValue as unknown as IDataColumnContext}>{children}</DataColumnContext.Provider>
      </DataRowsContext.Provider>
    </PaginationModalContext.Provider>
  );
};

// Export contexts for custom hooks
export { PaginationModalContext, DataRowsContext, DataColumnContext };