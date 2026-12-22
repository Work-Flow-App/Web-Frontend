import React from 'react';
import { Button } from '../../../../../components/UI/Button';
import AddIcon from '@mui/icons-material/Add';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import * as S from './EstimateEmptyState.styles';

interface EstimateEmptyStateProps {
  onAdd: () => void;
}

/** Shown instead of an empty table when the job has no line items yet. */
export const EstimateEmptyState: React.FC<EstimateEmptyStateProps> = ({ onAdd }) => (
  <S.Wrapper>
    <S.Box>
      <S.IconTile>
        <DescriptionOutlinedIcon />
      </S.IconTile>
      <S.Title>No line items yet</S.Title>
      <S.Text>
        Add the work and materials for this job. Once the customer approves them, you can turn them into an invoice.
      </S.Text>
      <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={onAdd} sx={S.addButtonSx}>
        Add line item
      </Button>
    </S.Box>
  </S.Wrapper>
);
