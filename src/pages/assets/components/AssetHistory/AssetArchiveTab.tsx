import React, { useState, useEffect, useCallback } from 'react';
import { Box } from '@mui/material';
import Table from '../../../../components/UI/Table/Table';
import { assetService } from '../../../../services/api';
import type { AssetResponse } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { getAssetArchiveColumns, type AssetArchiveRow } from './AssetArchiveDataColumn';
import * as S from './AssetHistory.styles';

export const AssetArchiveTab: React.FC = () => {
  const { showError } = useSnackbar();
  const { formatCurrency } = useCurrency();
  const [archivedAssets, setArchivedAssets] = useState<AssetArchiveRow[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchArchivedAssets = useCallback(async () => {
    try {
      setLoading(true);
      const { data: archivedOnly } = await assetService.getAllAssetPages({ archived: true });

      const transformedData: AssetArchiveRow[] = archivedOnly.map((asset: AssetResponse) => ({
        id: asset.id || 0,
        assetRef: asset.assetRef,
        name: asset.name || '',
        assetTag: asset.assetTag,
        serialNumber: asset.serialNumber,
        purchasePrice: asset.purchasePrice,
        purchaseDate: asset.purchaseDate,
        archivedAt: asset.updatedAt,
      }));

      setArchivedAssets(transformedData);
    } catch (error) {
      console.error('Error fetching archived assets:', error);
      showError(extractErrorMessage(error, 'Failed to load archived assets'));
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchArchivedAssets();
  }, [fetchArchivedAssets]);

  if (archivedAssets.length === 0 && !loading) {
    return (
      <S.EmptyStateContainer>
        <S.EmptyStateTitle>No archived assets found.</S.EmptyStateTitle>
        <S.EmptyStateSubtitle>
          Archived assets will appear here when you archive them from the assets list.
        </S.EmptyStateSubtitle>
      </S.EmptyStateContainer>
    );
  }

  return (
    <Box>
      <Table<AssetArchiveRow>
        columns={getAssetArchiveColumns(formatCurrency)}
        data={archivedAssets}
        selectable={false}
        showActions={false}
        loading={loading}
        emptyMessage="No archived assets available."
        rowsPerPage={20}
        showPagination={true}
      />
    </Box>
  );
};
