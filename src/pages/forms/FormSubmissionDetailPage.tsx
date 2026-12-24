import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { Loader } from '../../components/UI';
import { NotFoundState } from '../../components/UI/NotFoundState';
import { queries } from '../../services/queries';
import { FormSheet } from './components/FormSheet';

export const FormSubmissionDetailPage: React.FC = () => {
  const { submissionId } = useParams<{ submissionId: string }>();
  const navigate = useNavigate();
  // There is no request for a single form, so it comes from the list the Forms page also uses
  const { data, isPending, isError, isFetching, refetch } = useQuery(queries.formSubmissions());
  const form = data?.find((one) => String(one.id) === submissionId);

  // A form made a moment ago may not be in the saved list yet
  if (isPending || (!form && isFetching)) return <Loader />;
  if (form) return <FormSheet key={form.id} form={form} />;

  const back = { label: 'Back to forms', onClick: () => navigate('/company/forms') };
  return isError ? (
    <NotFoundState
      icon={<DescriptionOutlinedIcon />}
      title="Couldn't load this form"
      message="Check your internet connection, then try again."
      primaryAction={{ label: 'Try again', onClick: () => void refetch() }}
      secondaryAction={back}
    />
  ) : (
    <NotFoundState
      icon={<DescriptionOutlinedIcon />}
      title="This form doesn't exist"
      message="It may have been deleted, or the link you followed is wrong."
      documentTitle="Form not found"
      primaryAction={back}
    />
  );
};

export default FormSubmissionDetailPage;
