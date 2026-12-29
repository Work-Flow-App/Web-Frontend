import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import type { AddressRequest } from '../../../../services/api';
import LocationMapField from '../../../jobs/components/JobFormFields/LocationMapField';
import { placeAddress, placeValues, type PlaceValues } from './placeAddress';
import { Sheet } from '../../../../components/UI/Sheet/Sheet';
import * as S from './Equipment.styles';

interface ElsewhereSheetProps {
  toolName: string;
  busy: boolean;
  onUse: (address: AddressRequest) => void;
  onClose: () => void;
}

/** Choosing an address that isn't a job, like a storage unit. */
export const ElsewhereSheet: React.FC<ElsewhereSheetProps> = ({ toolName, busy, onUse, onClose }) => {
  const form = useForm<PlaceValues>({ defaultValues: placeValues() });
  const address = placeAddress(form.watch());
  return (
    <Sheet open labelledBy="elsewhere-title" onClose={onClose}>
      <S.Inside>
        <S.SheetHead>
          <h2 id="elsewhere-title">Where is the {toolName} going?</h2>
          <S.TextButton onClick={onClose}>Cancel</S.TextButton>
        </S.SheetHead>
        <FormProvider {...form}>
          <LocationMapField namePrefix="place" />
        </FormProvider>
        <S.Big disabled={!address || busy} onClick={() => address && onUse(address)} sx={{ mt: 2.5 }}>
          {address ? 'Put it there' : 'Search for an address first'}
        </S.Big>
      </S.Inside>
    </Sheet>
  );
};
