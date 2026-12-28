import React from 'react';
import { useNavigate } from 'react-router-dom';
import type { FormSubmissionResponse, WorkerResponse } from '../../../../services/api';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import { titleOf } from './lights';
import * as S from './TrafficLight.styles';

interface FormRowProps {
  form: FormSubmissionResponse;
  worker?: WorkerResponse;
  /** How far it is, after the job */
  about: string;
  children?: React.ReactNode;
}

export const FormRow: React.FC<FormRowProps> = ({ form, worker, about, children }) => {
  const navigate = useNavigate();
  return (
    <S.Row>
      <S.OpenButton onClick={() => navigate(`/company/forms/submissions/${form.id}`)}>
        <FormFace worker={worker} id={form.workerId} name={form.workerName} />
        <S.About>
          <b>{titleOf(form)}</b>
          <small>{[form.workerName, form.jobRef && `Job ${form.jobRef}`, about].filter(Boolean).join(', ')}</small>
        </S.About>
      </S.OpenButton>
      {children}
    </S.Row>
  );
};
