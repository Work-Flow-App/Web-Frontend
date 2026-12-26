import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Dropdown } from '../../../../components/UI/Forms/Dropdown';
import { FormField } from '../../../../components/UI/FormComponents';
import { LoadFailed } from '../../../../components/UI/LoadFailed';
import { queries } from '../../../../services/queries';
import { workerOptions } from './certificateRules';
import * as S from './CertificateForm.styles';

/** Whose certificate it is. The workers are only asked for once this is on screen. */
export const WorkerField: React.FC = () => {
  const { data, isLoading, isError, refetch } = useQuery(queries.workers());
  const options = useMemo(() => workerOptions(data ?? []), [data]);

  if (isError && !data) return <LoadFailed what="your workers" onRetry={() => void refetch()} />;

  if (data && !options.length) return <S.FieldNote>You have no workers yet. Add one on the All team members page first.</S.FieldNote>;

  return (
    <FormField label="Worker" required>
      <Dropdown
        name="workerId"
        placeHolder={isLoading ? 'Loading your workers' : 'Choose a worker'}
        preFetchedOptions={options}
        isPreFetchLoading={isLoading}
        disabled={isLoading}
        fullWidth
        disablePortal
      />
    </FormField>
  );
};
