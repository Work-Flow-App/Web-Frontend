import React, { useState } from 'react';
import { JOB_STATUS_OPTIONS } from '../../../../enums';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { jobService, type JobResponse, type JobUpdateRequest } from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Row } from '../JobOverview/JobOverview.styles';
import { MainButton, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { FactTile } from './FactTile';
import { showDay } from './facts';
import { closeOnEscape } from './party';
import * as S from './JobDetailsSection.styles';

interface JobSummaryProps {
  job: JobResponse;
  templateName?: string;
  /** Names of the equipment on the job, or empty */
  equipment: string;
  onOpenEquipment: () => void;
  onJobUpdate: (job: JobResponse) => void;
}

/** What the app itself keeps about a job: its status, number, template, equipment and dates */
export const JobSummary: React.FC<JobSummaryProps> = ({ job, templateName, equipment, onOpenEquipment, onJobUpdate }) => {
  const { showSuccess, showError } = useSnackbar();
  /** The status being chosen, while it's being changed */
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving || !job.id) return;
    if (status === job.status) return setStatus(null);
    setSaving(true);
    try {
      onJobUpdate((await jobService.patchJob(job.id, { status: status as JobUpdateRequest['status'] })).data);
      showSuccess('Status changed');
      setStatus(null);
    } catch (err) {
      showError(extractErrorMessage(err, "Couldn't change the status. Try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <S.Part aria-label="Job information">
      <S.PartHead>
        <h3>Job information</h3>
      </S.PartHead>
      <S.Facts>
        {status !== null ? (
          <S.FactForm onSubmit={save} onKeyDown={closeOnEscape(() => setStatus(null))}>
            <strong>Status</strong>
            <S.Choice autoFocus aria-label="Status" value={status} disabled={saving} onChange={(e) => setStatus(e.target.value)}>
              {JOB_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </S.Choice>
            <Row>
              <MainButton type="submit" aria-disabled={saving}>
                {saving ? 'Saving' : 'Save'}
              </MainButton>
              <QuietButton disabled={saving} onClick={() => setStatus(null)}>
                Cancel
              </QuietButton>
            </Row>
          </S.FactForm>
        ) : (
          <FactTile
            label="Status"
            text={JOB_STATUS_OPTIONS.find((option) => option.value === job.status)?.label ?? job.status}
            onClick={() => setStatus(job.status ?? '')}
          />
        )}
        <FactTile label="Job number" text={String(job.jobRef ?? job.id ?? '')} />
        {templateName && <FactTile label="Template" text={templateName} />}
        {job.workflowName && <FactTile label="Workflow" text={job.workflowName} />}
        <FactTile label="Equipment" text={equipment} onClick={onOpenEquipment} verb="Open" />
        {job.createdAt && <FactTile label="Created" text={showDay(job.createdAt)} />}
        {job.updatedAt && <FactTile label="Last changed" text={showDay(job.updatedAt)} />}
      </S.Facts>
    </S.Part>
  );
};
