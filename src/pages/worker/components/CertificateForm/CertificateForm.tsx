import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CertificateFormSchema, CertificateForWorkerSchema, type CertificateFormData } from '../../schema/CertificateFormSchema';
import { SetupFormWrapper } from '../../../../components/UI/SetupFormWrapper';
import { CertificateFormFields } from '../CertificateFormFields';
import { Button } from '../../../../components/UI/Button';
import {
  certificateService,
  CertificateType,
  type CertificateResponse,
} from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useGlobalModalInnerContext } from '../../../../components/UI/GlobalModal/context';
import { extractDropdownValue } from '../../../../utils/dropdownValue';
import { problemIn } from './certificateRules';
import { WorkerField } from './WorkerField';
import * as S from './CertificateForm.styles';

const MAX_FILE_SIZE_MB = 15;

export interface CertificateFormProps {
  isModal?: boolean;
  /** Present when an admin is uploading on behalf of a worker; absent for worker self-service */
  workerId?: number;
  /** An admin uploads from a page about everyone, so the form asks whose certificate it is */
  chooseWorker?: boolean;
  /** Existing certificate to edit metadata for (edit mode, worker self-service only) */
  certificate?: CertificateResponse;
  onSuccess?: () => void;
}

export const CertificateForm: React.FC<CertificateFormProps> = ({
  isModal = false,
  workerId,
  chooseWorker = false,
  certificate,
  onSuccess,
}) => {
  const isEdit = !!certificate;
  const { showSuccess } = useSnackbar();
  const { updateModalTitle, updateGlobalModalInnerConfig } = useGlobalModalInnerContext();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  // The Upload button stays pressable while a file is on its way: a second press waits for the first one
  const savingRef = useRef<Promise<{ success: boolean; message?: string }> | null>(null);

  useEffect(() => {
    if (isModal) {
      updateModalTitle(isEdit ? 'Edit Certificate' : 'Upload Certificate');
      updateGlobalModalInnerConfig({
        confirmModalButtonText: isEdit ? 'Save Changes' : 'Upload',
      });
    }
  }, [isModal, isEdit, updateModalTitle, updateGlobalModalInnerConfig]);

  const handleChooseFile = (e: React.MouseEvent) => {
    e.preventDefault();
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    if (selected && selected.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setFile(null);
      setFileError(`File size must be less than ${MAX_FILE_SIZE_MB}MB`);
      return;
    }
    setFile(selected);
    setFileError(null);
  };

  const save = useCallback(
    async (data: CertificateFormData) => {
      const type = extractDropdownValue<CertificateType>(data.type) as CertificateType;
      const details = {
        name: data.name,
        issuingAuthority: data.issuingAuthority || undefined,
        issueDate: data.issueDate || undefined,
        expiryDate: data.expiryDate || undefined,
      };

      // SetupFormWrapper shows the message
      const message = problemIn({ ...details, type, customTypeLabel: data.customTypeLabel });
      if (message) return { success: false, message };

      if (certificate) {
        await certificateService.updateMyCertificate(certificate.id, details);
        showSuccess('Certificate updated successfully');
      } else {
        if (!file) {
          setFileError('Choose the file first');
          return { success: false, message: 'Choose the file first' };
        }
        const payload = {
          ...details,
          file,
          type,
          customTypeLabel: type === CertificateType.Other ? data.customTypeLabel : undefined,
        };
        const forWorker = chooseWorker ? extractDropdownValue(data.workerId) : workerId;
        if (chooseWorker && !forWorker) return { success: false, message: 'Choose a worker first' };

        updateGlobalModalInnerConfig({ confirmModalButtonText: 'Uploading' });
        try {
          if (forWorker) await certificateService.uploadWorkerCertificate(forWorker, payload);
          else await certificateService.uploadMyCertificate(payload);
        } finally {
          updateGlobalModalInnerConfig({ confirmModalButtonText: 'Upload' });
        }
        showSuccess('Certificate uploaded successfully');
      }

      onSuccess?.();
      return { success: true };
    },
    [certificate, file, workerId, chooseWorker, showSuccess, updateGlobalModalInnerConfig, onSuccess]
  );

  const handleSubmit = useCallback(
    (data: CertificateFormData) => {
      savingRef.current ??= save(data).finally(() => {
        savingRef.current = null;
      });
      return savingRef.current;
    },
    [save]
  );

  return (
    <SetupFormWrapper
      schema={chooseWorker ? CertificateForWorkerSchema : CertificateFormSchema}
      errorMessage={isEdit ? 'Failed to update certificate' : 'Failed to upload certificate'}
      defaultValues={
        certificate
          ? {
              type: certificate.type,
              customTypeLabel: certificate.customTypeLabel || '',
              name: certificate.name,
              issuingAuthority: certificate.issuingAuthority || '',
              issueDate: certificate.issueDate || '',
              expiryDate: certificate.expiryDate || '',
            }
          : undefined
      }
      onSubmit={handleSubmit}
      isModal={isModal}
    >
      {chooseWorker && <WorkerField />}
      {!isEdit && (
        <S.FileFieldWrapper>
          <S.FileButtonRow>
            <Button type="button" variant="outlined" color="secondary" onClick={handleChooseFile}>
              Choose File
            </Button>
            <S.FileName>{file ? file.name : 'No file selected'}</S.FileName>
          </S.FileButtonRow>
          {fileError && <S.FieldErrorText>{fileError}</S.FieldErrorText>}
          <input ref={fileInputRef} type="file" style={{ display: 'none' }} onChange={handleFileChange} />
        </S.FileFieldWrapper>
      )}
      <CertificateFormFields />
    </SetupFormWrapper>
  );
};
