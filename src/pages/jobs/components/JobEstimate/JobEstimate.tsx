import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import type { ClientResponse, CustomerResponse, EstimateDocumentResponse, EstimateLineItemResponse, InvoiceResponse, JobResponse } from '../../../../services/api';
import { LineItemStatusUpdateRequestStatusEnum as Status, estimateService } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { isMissingRecordError } from '../../../../utils/httpStatus';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { Ask, Card, Chevron, Empty, Row } from '../JobOverview/JobOverview.styles';
import { MainButton, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { useMoney } from '../../../../hooks/useMoney';
import { InvoiceMaker } from './InvoiceMaker';
import { ItemPanel } from './ItemPanel';
import { PdfPanel } from './PdfPanel';
import { GROUPS, dateText, stateOf, totalsOf, type ItemState } from './estimate';
import * as S from './JobEstimate.styles';
import { plural } from '../../../../utils/words';

type Panel = { kind: 'add' } | { kind: 'change'; item: EstimateLineItemResponse } | { kind: 'invoice' } | { kind: 'estimate' };
type Paper = { key: string; invoice: boolean; number?: string; sum?: number; made?: string; until?: string; open: () => Promise<string | undefined> };

interface JobEstimateProps {
  job: JobResponse;
  customer: CustomerResponse | null;
  client: ClientResponse | null;
}

/** What the job costs, what the customer agreed to, and what has been billed. */
export const JobEstimate: React.FC<JobEstimateProps> = ({ job, customer, client }) => {
  const money = useMoney();
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const jobId = job.id ?? 0;
  const query = useQuery({ ...queries.estimateByJob(jobId), enabled: jobId > 0 });
  const estimate = query.data;
  const estimateId = estimate?.id;
  const invoices = useQuery({ ...queries.estimateInvoices(estimateId ?? 0), enabled: Boolean(estimateId) });
  const documents = useQuery({ ...queries.estimateDocuments(estimateId ?? 0), enabled: Boolean(estimateId) });

  const [panel, setPanel] = useState<Panel | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [removing, setRemoving] = useState(false);
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['estimates'] });
    // The server clears out PDFs that no longer hold anything a moment after it answers
    setTimeout(() => void queryClient.invalidateQueries({ queryKey: ['estimates'] }), 1500);
  };

  const run = async (work: () => Promise<unknown>, done: string, failed: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await work();
      showSuccess(done);
      setOpenId(null);
      setRemoving(false);
    } catch (error) {
      showError(extractErrorMessage(error, failed));
    } finally {
      await refresh();
      setBusy(false);
    }
  };

  if (query.isLoading) return <Loader centered minHeight="300px" />;

  if (!estimate || !estimateId) {
    const missing = !query.isError || isMissingRecordError(query.error);
    return (
      <Card>
        <Empty>
          <strong>{missing ? 'This job has no estimate' : "Couldn't load the estimate"}</strong>
          {missing ? 'It was made before estimates were part of a job.' : 'Check your connection and try again.'}
          {!missing && <QuietButton onClick={() => void query.refetch()}>Try again</QuietButton>}
        </Empty>
      </Card>
    );
  }

  const items = estimate.lineItems ?? [];
  const all = totalsOf(items);
  const groups = GROUPS.map((group) => {
    const own = items.filter((item) => stateOf(item) === group.state);
    return { ...group, items: own, net: totalsOf(own).net };
  }).filter((group) => group.items.length > 0);
  const invoiceOf = (item: EstimateLineItemResponse) => invoices.data?.find((invoice) => invoice.lineItems?.some((line) => (line.sourceLineItemId ?? line.id) === item.id));

  const setStatus = (list: EstimateLineItemResponse[], status: Status) => async () => {
    // One at a time: they all change the same estimate
    for (const item of list) await estimateService.updateLineItemStatus(estimateId, item.id!, { status });
  };
  const approve = (list: EstimateLineItemResponse[]) =>
    run(setStatus(list, Status.Approved), list.length > 1 ? 'All approved' : 'Approved', "The approval wasn't saved. Try again.");
  const sendBack = (item: EstimateLineItemResponse) => run(setStatus([item], Status.Available), 'Moved back to Not sent yet', "That wasn't saved. Try again.");

  const action: Record<ItemState, React.ReactNode> = {
    APPROVED: (
      <MainButton disabled={busy} onClick={() => setPanel({ kind: 'invoice' })}>
        Create invoice
      </MainButton>
    ),
    AVAILABLE: (
      <QuietButton disabled={busy} onClick={() => setPanel({ kind: 'estimate' })}>
        Make estimate PDF
      </QuietButton>
    ),
    WAITING_APPROVAL: (() => {
      const waiting = items.filter((item) => stateOf(item) === 'WAITING_APPROVAL');
      return (
        waiting.length > 1 && (
          <QuietButton disabled={busy} onClick={() => void approve(waiting)}>
            Mark all approved
          </QuietButton>
        )
      );
    })(),
    INVOICED: null,
  };

  const papers: Paper[] = [
    ...(invoices.data ?? []).map((paper: InvoiceResponse) => ({
      key: `i${paper.id}`,
      invoice: true,
      number: paper.invoiceNumber,
      sum: paper.grandTotal,
      made: paper.createdAt,
      until: paper.dueDate,
      open: async () => paper.presignedUrl,
    })),
    ...(documents.data ?? []).map((paper: EstimateDocumentResponse) => ({
      key: `e${paper.id}`,
      invoice: false,
      number: paper.documentNumber,
      sum: paper.grandTotal,
      made: paper.createdAt,
      until: paper.validUntil,
      // Its link stops working after a while, so a fresh one is asked for
      open: async () => (await estimateService.getEstimateDocument(paper.id!)).data?.presignedUrl,
    })),
  ].sort((a, b) => (b.made ?? '').localeCompare(a.made ?? ''));

  const openPaper = async (paper: Paper) => {
    try {
      const url = await paper.open();
      if (!url) throw new Error('no link');
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch {
      showError("Couldn't open the PDF. Try again.");
    }
  };

  const row = (item: EstimateLineItemResponse) => {
    const state = stateOf(item);
    const open = item.id === openId;
    const onInvoice = state === 'INVOICED' ? invoiceOf(item) : undefined;
    return (
      <S.Item key={item.id}>
        <S.ItemButton
          aria-expanded={open}
          onClick={() => {
            setOpenId(open ? null : item.id!);
            setRemoving(false);
          }}
        >
          <span className="about">
            <b>{item.productDescription || item.productCode || 'No name'}</b>
            {item.quantity !== 1 && (
              <small>
                {item.quantity} × {money(item.unitPrice)}
              </small>
            )}
          </span>
          <span className="sum">{money(item.netAmount)}</span>
          <Chevron $open={open}>
            <ChevronRightRoundedIcon />
          </Chevron>
        </S.ItemButton>
        {open && (
          <S.ItemMore>
            <S.Facts>
              <dt>Code</dt>
              <dd>{item.productCode || 'None'}</dd>
              <dt>VAT</dt>
              <dd>
                {money(item.vatAmount)}, {item.vatRate ?? 0}%
              </dd>
              <dt>With VAT</dt>
              <dd>{money(item.totalAmount)}</dd>
              {item.additionalDetails && (
                <>
                  <dt>Details</dt>
                  <dd>{item.additionalDetails}</dd>
                </>
              )}
            </S.Facts>
            {state === 'INVOICED' ? (
              <S.Note>On invoice {onInvoice?.invoiceNumber ?? ''}, so it can no longer change.</S.Note>
            ) : removing ? (
              <Ask role="alertdialog" aria-label="Remove this item?">
                <div>
                  <strong>Remove this item?</strong>
                  It comes off this estimate. Your price list keeps it.
                </div>
                <Row>
                  <MainButton
                    autoFocus
                    disabled={busy}
                    onClick={() => void run(() => estimateService.unlinkLineItem(estimateId, item.id!), 'Item removed', "The item wasn't removed. Try again.")}
                  >
                    Remove
                  </MainButton>
                  <QuietButton disabled={busy} onClick={() => setRemoving(false)}>
                    Keep it
                  </QuietButton>
                </Row>
              </Ask>
            ) : (
              <Row>
                {state === 'WAITING_APPROVAL' && (
                  <>
                    <MainButton disabled={busy} onClick={() => void approve([item])}>
                      Mark approved
                    </MainButton>
                    <QuietButton disabled={busy} onClick={() => void sendBack(item)}>
                      Not approved
                    </QuietButton>
                  </>
                )}
                {state === 'APPROVED' && (
                  <QuietButton disabled={busy} onClick={() => void sendBack(item)}>
                    Undo approval
                  </QuietButton>
                )}
                <QuietButton disabled={busy} onClick={() => setPanel({ kind: 'change', item })}>
                  Change
                </QuietButton>
                <QuietButton disabled={busy} onClick={() => setRemoving(true)}>
                  Remove
                </QuietButton>
              </Row>
            )}
          </S.ItemMore>
        )}
      </S.Item>
    );
  };

  const papersFailed = invoices.isError || documents.isError;
  const canSend = items.some((item) => stateOf(item) !== 'INVOICED');

  return (
    <section aria-label="Estimate">
      <S.Head>
        <h2>Estimate</h2>
        {items.length > 0 && (
          <QuietButton onClick={() => setPanel({ kind: 'add' })}>
            <AddRoundedIcon />
            Add item
          </QuietButton>
        )}
      </S.Head>

      {!items.length ? (
        <Card>
          <Empty>
            <strong>No items yet</strong>
            Add the work and materials for this job.
            <MainButton onClick={() => setPanel({ kind: 'add' })}>Add the first item</MainButton>
          </Empty>
        </Card>
      ) : (
        <S.Layout $aside>
          <div>
            <S.Hero aria-label="Estimate total">
              <S.HeroTop>
                <div>
                  Total before VAT
                  <S.Big>{money(all.net)}</S.Big>
                </div>
                <span>
                  <strong>{money(all.gross)}</strong> with VAT
                </span>
              </S.HeroTop>
              {all.net > 0 && (
                <S.Meter aria-hidden="true">
                  {[...groups]
                    .reverse()
                    .filter((group) => group.net > 0)
                    .map((group) => (
                      <S.MeterPart key={group.state} $color={group.color} $size={group.net} />
                    ))}
                </S.Meter>
              )}
              <S.Legend>
                {[...groups].reverse().map((group) => (
                  <div key={group.state}>
                    <dt>
                      <span style={{ backgroundColor: group.color }} />
                      {group.title}
                    </dt>
                    <dd>{money(group.net)}</dd>
                  </div>
                ))}
              </S.Legend>
            </S.Hero>

            {groups.map((group) => (
              <S.Group key={group.state} aria-label={group.title}>
                <S.GroupHead>
                  <div>
                    <h3>{group.title}</h3>
                    <p>
                      {money(group.net)}, {plural(group.items.length, 'item')}
                    </p>
                  </div>
                  {action[group.state]}
                </S.GroupHead>
                <Card as="div">{group.items.map(row)}</Card>
              </S.Group>
            ))}
          </div>

          <S.Papers aria-label="Estimates and invoices">
            <h3>Estimates and invoices</h3>
            {papersFailed ? (
              <p role="alert">Some PDFs didn't load.</p>
            ) : (
              !papers.length && !invoices.isLoading && !documents.isLoading && <p>The PDFs you make show here.</p>
            )}
            {papers.map((paper) => (
              <S.Paper key={paper.key} onClick={() => void openPaper(paper)} aria-label={`Open ${paper.invoice ? 'invoice' : 'estimate'} ${paper.number ?? ''}`}>
                <S.PaperIcon $invoice={paper.invoice} aria-hidden="true">
                  <DescriptionOutlinedIcon />
                </S.PaperIcon>
                <span className="text">
                  <b>
                    {paper.invoice ? 'Invoice' : 'Estimate'}, {money(paper.sum)}
                  </b>
                  <small>{paper.number}</small>
                  <small>
                    Made {dateText(paper.made)}
                    {paper.until && `, ${paper.invoice ? 'due' : 'valid until'} ${dateText(paper.until)}`}
                  </small>
                </span>
                <OpenInNewRoundedIcon />
              </S.Paper>
            ))}
            {papersFailed && (
              <QuietButton sx={{ width: '100%', mb: 1 }} onClick={() => void refresh()}>
                Try again
              </QuietButton>
            )}
            {canSend && (
              <QuietButton sx={{ width: '100%', mt: 0.5, mb: 1 }} onClick={() => setPanel({ kind: 'estimate' })}>
                New estimate PDF
              </QuietButton>
            )}
          </S.Papers>
        </S.Layout>
      )}

      {(panel?.kind === 'add' || panel?.kind === 'change') && (
        <ItemPanel
          estimate={estimate}
          item={panel.kind === 'change' ? panel.item : undefined}
          onClose={() => setPanel(null)}
          onSaved={() => {
            setPanel(null);
            void queryClient.invalidateQueries({ queryKey: queries.priceList().queryKey });
            void refresh();
          }}
        />
      )}
      {panel?.kind === 'invoice' && (
        <InvoiceMaker estimate={estimate} job={job} customer={customer} client={client} onClose={() => setPanel(null)} onMade={() => void refresh()} />
      )}
      {panel?.kind === 'estimate' && (
        <PdfPanel
          estimate={estimate}
          onClose={() => setPanel(null)}
          onMade={() => {
            setPanel(null);
            void refresh();
          }}
        />
      )}
    </section>
  );
};
