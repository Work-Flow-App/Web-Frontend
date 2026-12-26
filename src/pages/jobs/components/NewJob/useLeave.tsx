import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AskDialog } from '../../../../components/UI/AskDialog';

/** Asks before leaving a page with something on it that isn't saved. */
export const useLeave = (unsaved: boolean, title: string, text: string) => {
  const navigate = useNavigate();
  // Where to go once they agree to leave
  const [to, setTo] = useState<string | null>(null);

  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  return {
    leave: (path: string) => (unsaved ? setTo(path) : navigate(path)),
    question: (
      <AskDialog
        open={to !== null}
        title={title}
        text={text}
        choices={[
          { label: 'Keep going', look: 'main', onPick: () => setTo(null) },
          { label: 'Leave', look: 'danger', onPick: () => navigate(to ?? '/company/jobs') },
        ]}
        onClose={() => setTo(null)}
      />
    ),
  };
};
