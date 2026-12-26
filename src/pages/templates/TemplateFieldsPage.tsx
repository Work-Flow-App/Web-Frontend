import React from 'react';
import { Navigate, useParams } from 'react-router-dom';

/** The boxes of a form are on the form page now. Old links still work. */
export const TemplateFieldsPage: React.FC = () => {
  const { templateId } = useParams<{ templateId: string }>();
  return <Navigate to={`/company/jobs/templates?look=${templateId}`} replace />;
};
