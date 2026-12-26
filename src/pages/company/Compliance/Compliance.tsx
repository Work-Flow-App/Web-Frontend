import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Tabs, Tab } from '@mui/material';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import FileUploadOutlinedIcon from '@mui/icons-material/FileUploadOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import { PageWrapper } from '../../../components/UI/PageWrapper';
import Table, { Pagination } from '../../../components/UI/Table';
import type { ITableAction } from '../../../components/UI/Table/ITable';
import { useGlobalModalOuterContext, ModalSizes, ConfirmationModal } from '../../../components/UI/GlobalModal';
import { certificateService } from '../../../services/api';
import type { ExpiringCertificateResponse } from '../../../services/api';
import { CertificateForm, useViewCertificate } from '../../worker/components/CertificateForm';
import { useCompanyRole } from '../../../contexts/CompanyRoleContext';
import { useSnackbar } from '../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../utils/errorHandler';
import {
  createCompanyCertificateColumns,
  mapCompanyCertificateToRow,
  type CompanyCertificateTableRow,
} from './Compliance.columns';
import * as S from './Compliance.styles';

const PAGE_SIZE = 20;

const DAYS_OPTIONS = [
  { value: 7, label: 'Next 7 days' },
  { value: 14, label: 'Next 14 days' },
  { value: 30, label: 'Next 30 days' },
  { value: 60, label: 'Next 60 days' },
  { value: 90, label: 'Next 90 days' },
];

export const Compliance: React.FC = () => {
  const { canManageWorkers } = useCompanyRole();
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const { showError, showSuccess } = useSnackbar();
  const { viewCertificate, viewer } = useViewCertificate();
  const [activeTab, setActiveTab] = useState(0);

  // All Certificates tab (server-paginated)
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState<CompanyCertificateTableRow[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingAll, setLoadingAll] = useState(true);
  const [allFailed, setAllFailed] = useState(false);

  const fetchAllCertificates = useCallback(async () => {
    try {
      setLoadingAll(true);
      setAllFailed(false);
      const { data } = await certificateService.getAllCertificates(page, PAGE_SIZE);
      setRows((data.content || []).map(mapCompanyCertificateToRow));
      setTotalPages(Math.max(1, data.page?.totalPages || 1));
    } catch (error) {
      setAllFailed(true);
      showError(extractErrorMessage(error, 'Failed to load certificates'));
    } finally {
      setLoadingAll(false);
    }
  }, [page, showError]);

  useEffect(() => {
    if (activeTab === 0) fetchAllCertificates();
  }, [activeTab, fetchAllCertificates]);

  // Expiring Soon tab
  const [days, setDays] = useState(30);
  const [expiringCertificates, setExpiringCertificates] = useState<ExpiringCertificateResponse[]>([]);
  const [loadingExpiring, setLoadingExpiring] = useState(false);
  const [expiringFailed, setExpiringFailed] = useState(false);

  const fetchExpiring = useCallback(async () => {
    try {
      setLoadingExpiring(true);
      setExpiringFailed(false);
      const { data } = await certificateService.getExpiringCertificates(days);
      setExpiringCertificates(Array.isArray(data) ? data : []);
    } catch (error) {
      setExpiringFailed(true);
      showError(extractErrorMessage(error, 'Failed to load expiring certificates'));
    } finally {
      setLoadingExpiring(false);
    }
  }, [days, showError]);

  useEffect(() => {
    if (activeTab === 1) fetchExpiring();
  }, [activeTab, fetchExpiring]);

  // The expiring-certificates endpoint returns a flat, lighter DTO (no fileUrl/issuingAuthority/etc.)
  // so we adapt it into a CompanyCertificateTableRow directly rather than reusing mapCompanyCertificateToRow,
  // which expects the fuller CertificateResponse shape from the "All Certificates" endpoint.
  const expiringRows = useMemo(
    (): CompanyCertificateTableRow[] =>
      expiringCertificates.map((cert) => ({
        id: cert.certificateId,
        workerId: cert.workerId,
        workerName: cert.workerName,
        name: cert.name,
        type: cert.type,
        expiryDate: cert.expiryDate,
        raw: {
          id: cert.certificateId,
          workerId: cert.workerId,
          workerName: cert.workerName,
          type: cert.type,
          name: cert.name,
          expiryDate: cert.expiryDate,
          daysUntilExpiry: cert.daysUntilExpiry,
          expiringSoon: cert.daysUntilExpiry >= 0 && cert.daysUntilExpiry <= 30,
        },
      })),
    [expiringCertificates]
  );

  const handleUpload = () => {
    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.MEDIUM,
      fieldName: 'uploadCompanyCertificate',
      children: (
        <CertificateForm
          isModal
          chooseWorker
          onSuccess={() => {
            resetGlobalModalOuterProps();
            if (activeTab === 0) fetchAllCertificates();
            else fetchExpiring();
          }}
        />
      ),
    });
  };

  const handleDelete = useCallback(
    (row: CompanyCertificateTableRow) => {
      setGlobalModalOuterProps({
        isOpen: true,
        size: ModalSizes.SMALL,
        fieldName: 'deleteCompanyCertificate',
        children: (
          <ConfirmationModal
            title="Delete Certificate"
            message={`Delete "${row.name}" for ${row.workerName}?`}
            description="This action cannot be undone."
            variant="danger"
            confirmButtonText="Delete"
            cancelButtonText="Cancel"
            onConfirm={async () => {
              try {
                await certificateService.deleteWorkerCertificate(row.workerId, row.id);
                showSuccess('Certificate deleted');
                resetGlobalModalOuterProps();
                if (activeTab === 0) fetchAllCertificates();
                else fetchExpiring();
              } catch (error) {
                showError(extractErrorMessage(error, 'Failed to delete certificate'));
                resetGlobalModalOuterProps();
              }
            }}
            onCancel={() => resetGlobalModalOuterProps()}
          />
        ),
      });
    },
    [activeTab, setGlobalModalOuterProps, resetGlobalModalOuterProps, showSuccess, showError, fetchAllCertificates, fetchExpiring]
  );

  const actions: ITableAction<CompanyCertificateTableRow>[] = useMemo(
    () => [
      { id: 'view', label: 'View', onClick: viewCertificate },
      ...(canManageWorkers ? [{ id: 'delete', label: 'Delete', onClick: handleDelete, color: 'error' as const }] : []),
    ],
    [canManageWorkers, viewCertificate, handleDelete]
  );

  const columns = useMemo(() => createCompanyCertificateColumns(), []);

  return (
    <PageWrapper
      title="Certificates and checks"
      description="Company-wide certificate tracking and expiry monitoring."
      actions={canManageWorkers ? [{ label: 'Upload certificate', onClick: handleUpload, icon: <FileUploadOutlinedIcon fontSize="small" /> }] : []}
      dropdownOptions={activeTab === 1 ? DAYS_OPTIONS : undefined}
      dropdownValue={activeTab === 1 ? days : undefined}
      dropdownPlaceholder="Next 30 days"
      onDropdownChange={(value) => setDays(Number(value))}
    >
      <S.TabsWrapper>
        <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
          <Tab icon={<DescriptionOutlinedIcon fontSize="small" />} iconPosition="start" label="All Certificates" />
          <Tab icon={<WarningAmberOutlinedIcon fontSize="small" />} iconPosition="start" label="Expiring Soon" />
        </Tabs>
      </S.TabsWrapper>

      {activeTab === 0 && (
        <>
          <Table<CompanyCertificateTableRow>
            columns={columns}
            data={rows}
            showActions
            actions={actions}
            loading={loadingAll}
            failed={allFailed && { what: 'the certificates', onRetry: fetchAllCertificates }}
            emptyMessage={canManageWorkers ? 'No certificates yet. Press "Upload certificate" to add the first one.' : 'No certificates yet.'}
            onRowClick={viewCertificate}
          />
          {totalPages > 1 && (
            <S.PaginationWrapper>
              <Pagination currentPage={page + 1} totalPages={totalPages} onPageChange={(p) => setPage(p - 1)} />
            </S.PaginationWrapper>
          )}
        </>
      )}

      {activeTab === 1 && (
        <Table<CompanyCertificateTableRow>
          columns={columns}
          data={expiringRows}
          showActions
          actions={actions}
          loading={loadingExpiring}
          failed={expiringFailed && { what: 'the certificates', onRetry: fetchExpiring }}
          emptyMessage={`No certificates expiring in the next ${days} days.`}
          onRowClick={viewCertificate}
        />
      )}
      {viewer}
    </PageWrapper>
  );
};

export default Compliance;
