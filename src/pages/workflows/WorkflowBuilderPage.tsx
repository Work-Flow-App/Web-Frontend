import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import { Loader } from '../../components/UI';
import { NotFoundState } from '../../components/UI/NotFoundState';
import { queries } from '../../services/queries';
import { isMissingRecordError } from '../../utils/httpStatus';
import { WorkflowBuilder } from './components/WorkflowBuilder';

export const WorkflowBuilderPage: React.FC = () => {
  const navigate = useNavigate();
  const { workflowId } = useParams<{ workflowId: string }>();
  const id = Number(workflowId);
  const { data: workflow, error, isLoading, refetch } = useQuery({ ...queries.workflowToEdit(id), enabled: id > 0 });

  if (isLoading) return <Loader />;
  if (workflow) return <WorkflowBuilder key={id} workflow={workflow} />;
  const back = { label: 'Back to workflows', onClick: () => navigate('/company/workflows') };
  return error && !isMissingRecordError(error) ? (
    <NotFoundState
      icon={<AccountTreeOutlinedIcon />}
      title="Couldn't load this workflow"
      message="Something went wrong while loading it. Check your connection and try again."
      documentTitle="Workflow not loaded"
      primaryAction={{ label: 'Try again', onClick: () => void refetch() }}
      secondaryAction={back}
    />
  ) : (
    <NotFoundState
      icon={<AccountTreeOutlinedIcon />}
      title="This workflow doesn't exist"
      message="It may have been deleted, or the link you followed is wrong."
      documentTitle="Workflow not found"
      primaryAction={back}
    />
  );
};
