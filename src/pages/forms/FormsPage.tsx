import React from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { MyForms } from './components/MyForms';
import { TrafficLight } from './components/TrafficLight';

// The view is in the URL, so the back button and links land on the right one
const MY_FORMS = 'my-forms';
const NEW_FORM = '/company/forms/templates/new/builder';

/** Forms: the traffic light of sent forms, with "My forms" (making and changing them) behind a button. */
export const FormsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  if (searchParams.get('openAddModal') === 'true') return <Navigate to={NEW_FORM} replace />;
  if (searchParams.get('tab') === MY_FORMS) return <MyForms onBack={() => setSearchParams({})} />;
  // With no forms yet, the ready-made ones are the quickest start
  return <TrafficLight onMyForms={() => setSearchParams({ tab: MY_FORMS })} onMakeForm={() => navigate(`/company/forms?tab=${MY_FORMS}`)} />;
};

export default FormsPage;
