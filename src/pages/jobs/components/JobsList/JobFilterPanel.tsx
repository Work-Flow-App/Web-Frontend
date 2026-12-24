import React, { useState, useEffect } from 'react';
import { Divider } from '@mui/material';
import { StandaloneDropdown } from '../../../../components/UI/Forms/Dropdown';
import type { DropdownOption } from '../../../../components/UI/Forms/Dropdown';
import type { JobFilters } from '../../../../services/api';
import { Button } from '../../../../components/UI/Button';
import {
  FilterPopover,
  PanelContainer,
  PanelHeader,
  PanelTitle,
  PanelBody,
  FilterSection,
  PanelFooter,
  FilterRowWrapper,
  FilterLabel,
} from './JobFilterPanel.styles';

export type ViewTab = 'active' | 'completed' | 'cancelled' | 'archived';

const VIEW_OPTIONS: DropdownOption[] = [
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
  { label: 'Archived', value: 'archived' },
];

const STATUS_OPTIONS: DropdownOption[] = [
  { label: 'New', value: 'NEW' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
];

// StandaloneDropdown initialises its internal state from defaultValue on mount.
// We pass a full DropdownOption object (cast to string to satisfy the typed prop) so
// MUI Autocomplete can resolve getOptionLabel and isOptionEqualToValue correctly.
const toOption = (options: DropdownOption[], value?: string): DropdownOption | '' =>
  (value ? options.find((o) => o.value === value) : undefined) ?? '';

interface JobFilterPanelProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  viewTab: ViewTab;
  onChangeViewTab: (tab: ViewTab) => void;
  currentFilters: JobFilters;
  onApply: (filters: JobFilters) => void;
  templateOptions: DropdownOption[];
  customerOptions: DropdownOption[];
  clientOptions: DropdownOption[];
  workflowOptions: DropdownOption[];
  withView?: boolean;
}

export const JobFilterPanel: React.FC<JobFilterPanelProps> = ({
  anchorEl,
  onClose,
  viewTab,
  onChangeViewTab,
  currentFilters,
  onApply,
  templateOptions,
  customerOptions,
  clientOptions,
  workflowOptions,
  withView = true,
}) => {
  const [draft, setDraft] = useState<JobFilters>(currentFilters);
  // Incremented only when we want to force-remount the dropdowns (panel open /
  // reset / view toggle) — NOT on every selection, which was causing the remount
  // that wiped the visual selection immediately after the user picked an option.
  const [dropdownKey, setDropdownKey] = useState(0);

  useEffect(() => {
    if (anchorEl) {
      setDraft(currentFilters);
      setDropdownKey((k) => k + 1);
    }
  }, [anchorEl]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key: keyof JobFilters) => (v: string | number) =>
    setDraft((prev) => ({ ...prev, [key]: (v as string) || undefined }));

  const handleViewChange = (v: string | number) => {
    const value = v as ViewTab;
    if (!value) return;
    if (value !== 'active') {
      setDraft({});
      setDropdownKey((k) => k + 1);
      onApply({});
    }
    onChangeViewTab(value);
  };

  const handleApply = () => {
    const cleaned = Object.fromEntries(
      Object.entries(draft).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ) as JobFilters;
    onApply(cleaned);
    onClose();
  };

  const handleClear = () => {
    setDraft({});
    setDropdownKey((k) => k + 1);
    onApply({});
    if (withView) onChangeViewTab('active');
    onClose();
  };

  const isFiltersDisabled = viewTab === 'archived';
  const isStatusDisabled = viewTab === 'archived' || viewTab === 'completed' || viewTab === 'cancelled';
  const statusPlaceholder =
    viewTab === 'completed'
      ? 'Completed'
      : viewTab === 'cancelled'
        ? 'Cancelled'
        : 'Any status';

  return (
    <FilterPopover
      open={Boolean(anchorEl)}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
    >
      <PanelContainer>
        <PanelHeader>
          <PanelTitle variant="subtitle2">{withView ? 'View & Filter' : 'Filter'}</PanelTitle>
        </PanelHeader>

        <Divider />

        <PanelBody>
          {/* The page of all jobs has tabs for this */}
          {withView && (
            <FilterRow label="View">
              <StandaloneDropdown
                key={`view-${dropdownKey}`}
                name="filter-view"
                placeHolder="Select view"
                preFetchedOptions={VIEW_OPTIONS}
                defaultValue={toOption(VIEW_OPTIONS, viewTab)}
                onChange={handleViewChange}
                disableClearable
                hideErrorMessage
                fullWidth
              />
            </FilterRow>
          )}

          <FilterSection $disabled={isFiltersDisabled}>
            <FilterRow label="Status">
              <StandaloneDropdown
                key={`status-${dropdownKey}`}
                name="filter-status"
                placeHolder={statusPlaceholder}
                preFetchedOptions={STATUS_OPTIONS}
                defaultValue={toOption(STATUS_OPTIONS, draft.status)}
                onChange={set('status')}
                hideErrorMessage
                fullWidth
                disabled={isStatusDisabled}
              />
            </FilterRow>

            {templateOptions.length > 0 && (
              <FilterRow label="Template">
                <StandaloneDropdown
                  key={`template-${dropdownKey}`}
                  name="filter-template"
                  placeHolder="Any template"
                  preFetchedOptions={templateOptions}
                  defaultValue={toOption(templateOptions, draft.templateName)}
                  onChange={set('templateName')}
                  hideErrorMessage
                  fullWidth
                />
              </FilterRow>
            )}

            {customerOptions.length > 0 && (
              <FilterRow label="Customer">
                <StandaloneDropdown
                  key={`customer-${dropdownKey}`}
                  name="filter-customer"
                  placeHolder="Any customer"
                  preFetchedOptions={customerOptions}
                  defaultValue={toOption(customerOptions, draft.customerName)}
                  onChange={set('customerName')}
                  hideErrorMessage
                  fullWidth
                />
              </FilterRow>
            )}

            {clientOptions.length > 0 && (
              <FilterRow label="Client">
                <StandaloneDropdown
                  key={`client-${dropdownKey}`}
                  name="filter-client"
                  placeHolder="Any client"
                  preFetchedOptions={clientOptions}
                  defaultValue={toOption(clientOptions, draft.clientName)}
                  onChange={set('clientName')}
                  hideErrorMessage
                  fullWidth
                />
              </FilterRow>
            )}

            {workflowOptions.length > 0 && (
              <FilterRow label="Workflow">
                <StandaloneDropdown
                  key={`workflow-${dropdownKey}`}
                  name="filter-workflow"
                  placeHolder="Any workflow"
                  preFetchedOptions={workflowOptions}
                  defaultValue={toOption(workflowOptions, draft.workflowName)}
                  onChange={set('workflowName')}
                  hideErrorMessage
                  fullWidth
                />
              </FilterRow>
            )}
          </FilterSection>
        </PanelBody>

        <Divider />

        <PanelFooter>
          <Button variant="outlined" color="secondary" size="small" onClick={handleClear}>
            Reset all
          </Button>
          <Button variant="contained" color="primary" size="small" onClick={handleApply} disabled={isFiltersDisabled}>
            Apply filters
          </Button>
        </PanelFooter>
      </PanelContainer>
    </FilterPopover>
  );
};

const FilterRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <FilterRowWrapper>
    <FilterLabel variant="caption" color="text.secondary">
      {label}
    </FilterLabel>
    {children}
  </FilterRowWrapper>
);
