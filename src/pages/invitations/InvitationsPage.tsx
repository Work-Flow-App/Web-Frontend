import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PageWrapper } from '../../components/UI/PageWrapper';
import Table from '../../components/UI/Table/Table';
import { workerService, type WorkerInvitationStatus } from '../../services/api';
import { useSnackbar } from '../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../utils/errorHandler';
import { IconButton, Tooltip, useTheme } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { InvitationsContainer } from './InvitationsPage.styles';
import { createInvitationColumns, type InvitationTableRow } from './InvitationsPage.columns';

export const InvitationsPage: React.FC = () => {
  const [search, setSearch] = useState('');
  const theme = useTheme();
  const [invitations, setInvitations] = useState<InvitationTableRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string | number>('ALL');
  const { showError } = useSnackbar();

  const fetchInvitations = useCallback(async () => {
    try {
      setLoading(true);
      setFailed(false);
      const response = await workerService.getWorkerInvitations();

      const transformedData: InvitationTableRow[] = response?.map((invitation: WorkerInvitationStatus) => ({
        id: invitation.invitationId,
        invitationId: invitation.invitationId,
        email: invitation.email,
        status: invitation.status,
        createdAt: invitation.createdAt,
        expiresAt: invitation.expiresAt,
        usedAt: invitation.usedAt,
      }));

      setInvitations(transformedData);
    } catch (error) {
      setFailed(true);
      console.error('Error fetching invitations:', error);
      showError(extractErrorMessage(error, 'Failed to load invitations'));
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchInvitations();
  }, [fetchInvitations]);

  // Filter invitations based on status
  const filteredInvitations = useMemo(() => {
    if (statusFilter === 'ALL') return invitations;
    return invitations.filter((inv) => inv.status === statusFilter);
  }, [invitations, statusFilter]);

  // Dropdown options for status filter
  const statusFilterOptions = useMemo(
    () => [
      { label: 'All Statuses', value: 'ALL' },
      { label: 'Pending', value: 'PENDING' },
      { label: 'Accepted', value: 'ACCEPTED' },
      { label: 'Expired', value: 'EXPIRED' },
    ],
    []
  );

  // Table columns
  const columns = useMemo(
    () => createInvitationColumns(theme),
    [theme]
  );

  return (
    <InvitationsContainer>
      <PageWrapper
        title="Worker Invitations"
        description="View and manage all worker invitations sent from your company."
        showSearch
        onSearchChange={setSearch}
        searchPlaceholder="Search invitations by email"
        dropdownOptions={statusFilterOptions}
        dropdownValue={statusFilter}
        dropdownPlaceholder="All Statuses"
        onDropdownChange={setStatusFilter}
        headerExtra={
          <Tooltip title="Refresh invitations">
            <IconButton onClick={fetchInvitations} disabled={loading} aria-label="Refresh invitations">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        }
      >
        <Table<InvitationTableRow>
          columns={columns}
          data={filteredInvitations}
          search={search}
          loading={loading}
          failed={failed && { what: 'your invitations', onRetry: fetchInvitations }}
          emptyMessage="No invitations found. Send your first worker invitation to get started."
          rowsPerPage={10}
          showPagination={true}
          enableStickyLeft={true}
          view={false}
        />
      </PageWrapper>
    </InvitationsContainer>
  );
};
