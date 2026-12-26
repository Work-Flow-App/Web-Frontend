import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { FilePreview } from '../../../../components/UI/FilePreview';
import { useFileViewer } from '../../../../components/UI/FileViewer';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { assetService } from '../../../../services/api';
import type { AssetAttachmentDto } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { formatAddress } from '../../../../utils/googleGeocoding';
import { httpStatusOf } from '../../../../utils/httpStatus';
import { FormFace } from '../../../forms/components/TrafficLight/FormFace';
import { Page } from '../../../forms/components/TrafficLight/TrafficLight.styles';
import { EquipmentForm } from './EquipmentForm';
import { daysLate, dueText, lengthOf, ownNotes, pictureOf, span, storageKeyOf, worthOn, type Tool } from './holdings';
import { MoveSheet } from './MoveSheet';
import { ToolDrawing } from './ToolPicture';
import { iconIn } from './toolShapes';
import { ValueCurve } from './ValueCurve';
import { useMoveTool } from './useMoveTool';
import * as S from './Equipment.styles';

const JOBS_LOADED = 100;
const HISTORY_SHOWN = 6;
const NO_FILES: AssetAttachmentDto[] = [];

/** Everything about one tool: who has it, who had it, what it's worth and its papers. */
export const EquipmentDetails: React.FC = () => {
  const { assetId } = useParams<{ assetId: string }>();
  const id = Number(assetId);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const { formatCurrency } = useCurrency();
  const { data: asset, error, isPending, refetch } = useQuery({ ...queries.asset(id), enabled: id > 0, retry: 1 });
  const history = useQuery({ ...queries.assetHistory(id), enabled: id > 0 });
  const { data: workers = [] } = useQuery(queries.workers());
  const { data: jobs = [] } = useQuery(queries.newestJobs(JOBS_LOADED));
  const move = useMoveTool();
  // An icon is saved as a file, but it isn't one of the tool's papers
  const files = useMemo(() => asset?.attachments?.filter((file) => !iconIn(file.fileName)) ?? NO_FILES, [asset]);
  const { openFile, viewer } = useFileViewer(files);
  const [moving, setMoving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [deletingFile, setDeletingFile] = useState<AssetAttachmentDto | null>(null);
  const [uploading, setUploading] = useState(false);
  const [allHistory, setAllHistory] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['company', 'assets'] });
  const back = (
    <S.TextButton onClick={() => navigate('/company/assets')} sx={{ textDecoration: 'none', gap: 1, px: 0.5, mb: 1 }}>
      <ArrowBackIosNewRoundedIcon sx={{ fontSize: 17 }} />
      Equipment
    </S.TextButton>
  );

  if (isPending && id > 0) {
    return (
      <Page aria-busy="true" aria-label="Loading this tool">
        {back}
        <S.Quiet className="busy" sx={{ minHeight: 300 }} />
      </Page>
    );
  }
  if (!asset) {
    const gone = !(id > 0) || [400, 403, 404].includes(httpStatusOf(error) ?? 0);
    return (
      <Page>
        {back}
        <S.Quiet>
          <b>{gone ? "This tool isn't here." : "Couldn't load this tool."}</b>
          {gone ? 'It may have been deleted, or the link is wrong.' : <S.Action onClick={() => void refetch()}>Try again</S.Action>}
        </S.Quiet>
      </Page>
    );
  }

  const holding = (history.data ?? []).find((assignment) => !assignment.returnedAt);
  const tool: Tool = { asset, assignment: asset.available ? undefined : holding };
  const nameOf = (workerId?: number) => workers.find((worker) => worker.id === workerId)?.name;
  const holder = nameOf(tool.assignment?.assignedWorkerId);
  const out = !asset.available && !asset.archived;
  const picture = pictureOf(asset.attachments);
  const icon = iconIn(picture?.fileName);
  const worth = formatCurrency(worthOn(asset));
  const keptAt = formatAddress(asset.warehouseAddress);
  const isAt = formatAddress(tool.assignment?.address);
  const notes = ownNotes(asset.description);
  const past = history.data ?? [];

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (chosen.length === 0) return;
    setUploading(true);
    try {
      await assetService.uploadAttachments(id, chosen);
      showSuccess(chosen.length === 1 ? 'File added' : `${chosen.length} files added`);
      await refresh();
    } catch (err) {
      showError(extractErrorMessage(err, "That file didn't upload. Try again."));
    } finally {
      setUploading(false);
    }
  };

  const deleteFile = async () => {
    try {
      await assetService.removeAttachment(id, storageKeyOf(deletingFile!.fileUrl!));
      await refresh();
    } catch (err) {
      showError(extractErrorMessage(err, "That didn't work. Try again."));
    } finally {
      setDeletingFile(null);
    }
  };

  const remove = async () => {
    try {
      await assetService.archiveAsset(id);
      showSuccess(`${asset.name} removed`);
      await refresh();
      navigate('/company/assets');
    } catch (err) {
      showError(extractErrorMessage(err, "That didn't work. Try again."));
      setRemoving(false);
    }
  };

  return (
    <Page>
      {back}
      <S.Hero>
        <div className="show">{picture?.fileUrl && !icon ? <img className="photo" src={picture.fileUrl} alt={asset.name} /> : <ToolDrawing name={asset.name} icon={icon} tone="dark" size={210} />}</div>
        <div style={{ minWidth: 0 }}>
          <h1>{asset.name}</h1>
          {asset.archived ? (
            <p>You don’t use this any more.</p>
          ) : !out ? (
            <>
              <p>It is here, ready to go.</p>
              {keptAt && <p className="quiet">{keptAt}</p>}
            </>
          ) : (
            <>
              <p>
                {holder ?? 'Someone'} has it{tool.assignment?.jobRef ? ` for Job ${tool.assignment.jobRef}` : ''}.
              </p>
              {tool.assignment && <p className={daysLate(tool.assignment) > 0 ? 'late' : 'quiet'}>{dueText(tool.assignment)}</p>}
              {isAt && <p className="quiet">{isAt}</p>}
            </>
          )}
          {!asset.archived && (
            <div className="buttons">
              {out ? (
                <S.Action $look="lime" disabled={move.busy || !tool.assignment} onClick={() => void move.bringBack([tool])}>
                  <CheckRoundedIcon fontSize="small" />
                  It is back
                </S.Action>
              ) : (
                <S.Action $look="lime" onClick={() => setMoving(true)}>
                  Hand it out
                </S.Action>
              )}
              {out && (
                <S.Action $look="glass" disabled={!tool.assignment} onClick={() => setMoving(true)}>
                  More
                </S.Action>
              )}
              <S.Action $look="glass" onClick={() => setEditing(true)}>
                <EditOutlinedIcon fontSize="small" />
                Change
              </S.Action>
            </div>
          )}
        </div>
      </S.Hero>

      <S.Cards>
        <div>
          <S.Card>
            <h2>Who had it</h2>
            {history.isError && !history.data ? (
              <S.TextButton onClick={() => void history.refetch()}>Couldn’t load this. Try again</S.TextButton>
            ) : past.length === 0 ? (
              <p>{history.isPending ? 'Loading…' : 'Nobody has had it yet.'}</p>
            ) : (
              <ol>
                {past.slice(0, allHistory ? undefined : HISTORY_SHOWN).map((assignment) => {
                  const worker = workers.find((w) => w.id === assignment.assignedWorkerId);
                  const note = ownNotes(assignment.notes);
                  return (
                    <li key={assignment.assignmentId}>
                      <FormFace worker={worker} id={assignment.assignedWorkerId ?? undefined} size={46} />
                      <span>
                        <b>{worker?.name ?? (assignment.assignedWorkerId ? 'Someone who left' : formatAddress(assignment.address) || 'Nobody named')}</b>
                        <small>{[assignment.jobRef ? `Job ${assignment.jobRef}` : 'No job', span(assignment)].join(', ')}</small>
                        {note && <small>{note}</small>}
                      </span>
                      <em>{lengthOf(assignment)}</em>
                    </li>
                  );
                })}
              </ol>
            )}
            {past.length > HISTORY_SHOWN && !allHistory && <S.TextButton onClick={() => setAllHistory(true)}>Show all {past.length}</S.TextButton>}
          </S.Card>
          <S.Card>
            <h2>Details</h2>
            {notes && <p>{notes}</p>}
            <dl>
              {(
                [
                  ['Number on it', asset.assetTag],
                  ['Serial number', asset.serialNumber],
                  ['Group', asset.groupName ?? 'None'],
                  ['Kept at', keptAt],
                ] as const
              ).map(
                ([label, value]) =>
                  value && (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  )
              )}
            </dl>
          </S.Card>
        </div>
        <div>
          <S.Card>
            <h2>Worth {worth} today</h2>
            <p>
              You paid {formatCurrency(asset.purchasePrice)} on {dayjs(asset.purchaseDate).format('D MMMM YYYY')}.{' '}
              {asset.depreciationRate ? `It loses about ${asset.depreciationRate}% of its value each year.` : 'It keeps its value.'}
            </p>
            <ValueCurve asset={asset} />
          </S.Card>
          <S.Card>
            <h2>Photos and papers</h2>
            {files.length === 0 ? (
              <p>Keep the manual, the receipt and photos here.</p>
            ) : (
              <S.Files>
                {files.map((file, index) => (
                  <div key={file.fileUrl ?? index}>
                    <FilePreview fileUrl={file.fileUrl} thumbnailUrl={file.thumbnailUrl} fileName={file.fileName} fileType={file.fileType} onOpen={() => openFile(index)} />
                    <div className="name">
                      <span title={file.fileName}>{file === picture ? 'Its picture' : file.fileName}</span>
                      <S.TextButton aria-label={`Delete ${file.fileName}`} onClick={() => setDeletingFile(file)} sx={{ minWidth: 40, minHeight: 40, p: 0 }}>
                        <CloseRoundedIcon sx={{ fontSize: 18 }} />
                      </S.TextButton>
                    </div>
                  </div>
                ))}
              </S.Files>
            )}
            {!asset.archived && (
              <S.Action disabled={uploading} onClick={() => fileRef.current?.click()}>
                <AddRoundedIcon fontSize="small" />
                {uploading ? 'Adding…' : 'Add a photo or paper'}
              </S.Action>
            )}
            <input ref={fileRef} type="file" multiple hidden onChange={(e) => void upload(e)} aria-label="Add a photo or paper" />
          </S.Card>
        </div>
      </S.Cards>

      {!asset.archived && (
        <S.Foot>
          <S.TextButton disabled={out} onClick={() => setRemoving(true)}>
            {out ? 'Bring it back before you remove it' : 'Remove from my equipment'}
          </S.TextButton>
        </S.Foot>
      )}

      {moving && <MoveSheet tool={tool} jobs={jobs} workers={workers} move={move} onEdit={() => { setMoving(false); setEditing(true); }} onClose={() => setMoving(false)} />}
      {editing && <EquipmentForm asset={asset} onClose={() => setEditing(false)} />}
      <AskDialog
        open={removing}
        title={`Remove the ${asset.name}?`}
        text="It moves to Old equipment, and you can’t bring it back from there. Who had it, and its papers, are kept."
        choices={[
          { label: 'Keep it', look: 'plain', onPick: () => setRemoving(false) },
          { label: 'Remove', look: 'danger', onPick: remove },
        ]}
        onClose={() => setRemoving(false)}
      />
      <AskDialog
        open={deletingFile !== null}
        title="Delete this file?"
        text="You can’t get it back."
        choices={[
          { label: 'Keep it', look: 'plain', onPick: () => setDeletingFile(null) },
          { label: 'Delete', look: 'danger', onPick: deleteFile },
        ]}
        onClose={() => setDeletingFile(null)}
      />
      {viewer}
    </Page>
  );
};
