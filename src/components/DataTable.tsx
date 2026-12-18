import type { ReactNode } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

export interface DataTableColumn<T> {
  key: string;
  label: string;
  align?: 'left' | 'center' | 'right';
  render: (row: T) => ReactNode;
  headerSx?: object;
  cellSx?: object;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  emptyText?: string;
  maxHeight?: number;
  onRowClick?: (row: T) => void;
  selectedRowKey?: string | null;
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  emptyText = 'No records found.',
  maxHeight,
  onRowClick,
  selectedRowKey,
}: DataTableProps<T>) {
  return (
    <TableContainer
      sx={
        maxHeight
          ? { maxHeight, overflow: 'auto' }
          : { overflowX: 'auto' }
      }
    >
      <Table size="small" stickyHeader={Boolean(maxHeight)}>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell
                key={column.key}
                align={column.align}
                sx={{ whiteSpace: 'nowrap', ...column.headerSx }}
              >
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                align="center"
                sx={{ py: 4, color: 'text.secondary', fontSize: '0.8125rem' }}
              >
                {emptyText}
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => {
              const rowKey = getRowKey(row);
              const selected = selectedRowKey === rowKey;

              return (
                <TableRow
                  key={rowKey}
                  hover
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onRowClick(row);
                          }
                        }
                      : undefined
                  }
                  sx={{
                    cursor: onRowClick ? 'pointer' : 'default',
                    ...(selected
                      ? {
                          '& td': {
                            backgroundColor: 'rgba(185, 230, 75, 0.12)',
                          },
                        }
                      : {}),
                  }}
                >
                  {columns.map((column) => (
                    <TableCell
                      key={column.key}
                      align={column.align}
                      sx={{
                        ...(column.align === 'right'
                          ? { fontVariantNumeric: 'tabular-nums' }
                          : {}),
                        ...column.cellSx,
                      }}
                    >
                      {column.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
