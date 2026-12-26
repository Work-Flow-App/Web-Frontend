import React, { useState } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import type {
  ClientResponse,
  CustomerResponse,
  JobResponse,
  JobTemplateFieldResponse,
  JobTemplateResponse,
} from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useCurrentMinute } from '../../../../hooks/useCurrentMinute';
import { formatAddress } from '../../../../utils/googleGeocoding';
import { AdditionalInformationSection } from '../AdditionalInformationSection';
import { splitAttachments } from '../BeforeAfterPhotos';
import { JobDetailsSection } from '../JobDetailsSection/JobDetailsSection';
import type { DetailsStart } from '../JobDetailsSection/party';
import { ChooseWorkflow } from './ChooseWorkflow';
import { CustomerCard } from './CustomerCard';
import { JobMoney } from './JobMoney';
import { NextUp } from './NextUp';
import { SidePanel } from './SidePanel';
import { StepDetails, StepMainActions } from './StepDetails';
import { StepsPanel } from './StepsPanel';
import { buildNeeds, currentStepIndex, type NeedAction, type StepPart } from './jobRules';
import { useJobSteps } from './useJobSteps';
import * as S from './JobOverview.styles';

interface JobOverviewProps {
  job: JobResponse;
  customer: CustomerResponse | null;
  client: ClientResponse | null;
  template: JobTemplateResponse | null;
  templateFields: JobTemplateFieldResponse[];
  savingStatus: boolean;
  onJobUpdate: (job: JobResponse) => void;
  onCustomerUpdate: (customer: CustomerResponse) => void;
  onClientUpdate: (client: ClientResponse) => void;
  onCompleteJob: () => void;
  onOpenTab: (tab: string) => void;
}

/** The job page's front screen: what to do next, the steps, and who and where the job is for. */
export const JobOverview: React.FC<JobOverviewProps> = ({
  job,
  customer,
  client,
  template,
  templateFields,
  savingStatus,
  onJobUpdate,
  onCustomerUpdate,
  onClientUpdate,
  onCompleteJob,
  onOpenTab,
}) => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const oneColumn = useMediaQuery(theme.breakpoints.down('md'));
  const now = useCurrentMinute().getTime();
  const jobSteps = useJobSteps(job);
  const { steps, workerOf } = jobSteps;

  const [openStepId, setOpenStepId] = useState<number | null>(null);
  const [part, setPart] = useState<StepPart | null>(null);
  const [panel, setPanel] = useState<'details' | 'notes' | null>(null);
  const [startWith, setStartWith] = useState<DetailsStart | undefined>();

  const current = steps[currentStepIndex(steps)];
  const photos = useQuery({ ...queries.stepAttachments(current?.id ?? 0), enabled: current?.id !== undefined }).data;
  const { before, after } = splitAttachments(photos ?? []);

  const address =
    formatAddress(job.address) ||
    formatAddress({ ...customer?.address, state: customer?.address?.county });
  const closed = job.status === 'COMPLETED' || job.status === 'CANCELLED';
  const needs = buildNeeds({
    steps,
    now,
    nameOf: (id) => workerOf(id)?.name,
    hasCustomer: Boolean(job.customerId || customer),
    hasClient: Boolean(job.clientId || client),
    unreachableCustomer: customer && !customer.telephone && !customer.mobile && !customer.email ? (customer.name ?? '') : undefined,
    hasAddress: Boolean(address),
    jobClosed: closed,
    currentPhotos: photos && { before: Boolean(before), after: Boolean(after) },
  });
  const withoutSteps = !jobSteps.isLoading && !jobSteps.isError && !jobSteps.hasWorkflow && !closed && !job.archived;
  const calmText = withoutSteps ? 'This job has no steps yet' : job.status === 'COMPLETED' ? 'This job is completed' : job.status === 'CANCELLED' ? 'This job is cancelled' : 'Nothing needs you right now';

  const openDetails = (start?: DetailsStart) => {
    setStartWith(start);
    setPanel('details');
  };
  const openStep = (stepId: number | null, openPart: StepPart | null = null) => {
    setOpenStepId(stepId);
    setPart(openPart);
  };

  const startWorkflow = async (workflowId: number, count: number) => {
    const changed = await jobSteps.startWorkflow(workflowId, count);
    if (changed) onJobUpdate(changed);
  };

  const act = (action: NeedAction) => {
    switch (action.type) {
      case 'add-customer':
        return openDetails('customer');
      case 'add-client':
        return openDetails('client');
      case 'open-details':
        return openDetails(action.at);
      case 'complete-job':
        return onCompleteJob();
      case 'open-step':
        openStep(action.stepId, action.part);
        // The step may be further down the page
        if (!phone) window.setTimeout(() => document.getElementById(`step-${action.stepId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
    }
  };

  const details = (step: (typeof steps)[number]) => (
    <div id={`step-${step.id}`}>
      <StepDetails key={step.id} step={step} jobSteps={jobSteps} part={part} onPart={setPart} phone={phone} onOpenHours={() => onOpenTab('work-logs')} />
    </div>
  );
  const openedStep = steps.find((step) => step.id === openStepId);

  const customerCard = (
    <CustomerCard
      job={job}
      customer={customer}
      client={client}
      address={address}
      compact={oneColumn}
      phone={phone}
      onOpenDetails={openDetails}
      onAdd={openDetails}
    />
  );
  const money = (
    <JobMoney
      job={job}
      customer={customer}
      client={client}
      alone={oneColumn}
      onOpenEstimate={() => onOpenTab('estimate')}
      onOpenNotes={() => setPanel('notes')}
      onOpenDetails={() => openDetails()}
      onAdd={openDetails}
    />
  );

  return (
    <>
      <S.Layout>
        {oneColumn && customerCard}
        <S.Column>
          {!jobSteps.isLoading && <NextUp needs={needs} calmText={calmText} calmNote={withoutSteps ? 'Choose a workflow and its steps appear here.' : undefined} busy={savingStatus} onAct={act} />}
          <StepsPanel job={job} jobSteps={jobSteps} now={now} phone={phone} openStepId={openStepId} onOpenStep={(id) => openStep(id)} renderDetails={details} chooseWorkflow={withoutSteps && <ChooseWorkflow workflowId={job.workflowId ?? undefined} onStart={startWorkflow} />} />
        </S.Column>
        <S.Card as="aside" aria-label="Customer and job value">
          {!oneColumn && customerCard}
          <S.CardBody sx={{ '&&': { py: 0 } }}>{money}</S.CardBody>
        </S.Card>
      </S.Layout>

      {phone && (
        <SidePanel
          open={Boolean(openedStep)}
          title={openedStep?.name || 'Step'}
          onClose={() => openStep(null)}
          footer={openedStep && <StepMainActions step={openedStep} jobSteps={jobSteps} onDone={() => openStep(null)} />}
        >
          {openedStep && details(openedStep)}
        </SidePanel>
      )}

      <SidePanel open={panel === 'details'} title="Job details" bleed onClose={() => setPanel(null)}>
        <JobDetailsSection
          key={startWith ?? 'details'}
          job={job}
          client={client}
          customer={customer}
          template={template}
          templateFields={templateFields}
          startWith={startWith}
          onOpenEquipment={() => onOpenTab('assets')}
          onJobUpdate={onJobUpdate}
          onCustomerUpdate={onCustomerUpdate}
          onClientUpdate={onClientUpdate}
        />
      </SidePanel>
      <SidePanel open={panel === 'notes'} title="Notes and files" onClose={() => setPanel(null)}>
        <AdditionalInformationSection job={job} />
      </SidePanel>
    </>
  );
};
