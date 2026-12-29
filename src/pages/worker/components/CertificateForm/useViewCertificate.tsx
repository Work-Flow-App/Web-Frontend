import { useCallback, useRef, useState } from 'react';
import { FileViewer } from '../../../../components/UI/FileViewer';
import type { ViewerFile } from '../../../../components/UI/FileViewer/FileViewer';
import { certificateService } from '../../../../services/api';
import type { CertificateResponse } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';

/** Opens a certificate's file on the page. Render `viewer` once in the page. */
export const useViewCertificate = () => {
  const { showError } = useSnackbar();
  const [file, setFile] = useState<ViewerFile | null>(null);
  // Only the last one that was asked for may open
  const wantedRef = useRef(0);

  const viewCertificate = useCallback(
    async ({ raw }: { raw: CertificateResponse }) => {
      const turn = ++wantedRef.current;
      try {
        // The list of certificates that end soon comes without their files
        const full = raw.fileUrl ? raw : (await certificateService.getWorkerCertificate(raw.workerId, raw.id)).data;
        if (turn !== wantedRef.current) return;
        if (!full.fileUrl) showError('This certificate has no file.');
        else setFile({ fileUrl: full.fileUrl, thumbnailUrl: full.thumbnailUrl, fileName: full.fileName || full.name });
      } catch (error) {
        if (turn === wantedRef.current) showError(extractErrorMessage(error, "Couldn't open this certificate"));
      }
    },
    [showError]
  );

  const viewer = <FileViewer files={file ? [file] : []} index={file ? 0 : null} onClose={() => setFile(null)} onIndexChange={() => undefined} />;
  return { viewCertificate, viewer };
};
