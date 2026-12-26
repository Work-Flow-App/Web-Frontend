import React from 'react';
import { useParams } from 'react-router-dom';
import { EditJob } from './components/NewJob';

export const EditJobPage: React.FC = () => {
  const jobId = Number(useParams().jobId);
  // Another job starts with a clean page
  return <EditJob key={jobId} jobId={jobId} />;
};
