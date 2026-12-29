import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Equipment, OldTools } from './components/Equipment';

export const AssetsPage: React.FC = () => {
  const [params] = useSearchParams();
  return params.get('tab') === 'old' ? <OldTools /> : <Equipment />;
};
