import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { LoadFailed } from '../../../../components/UI/LoadFailed';
import { Loader } from '../../../../components/UI/Loader';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { CertificateType, certificateService } from '../../../../services/api';
import type { CertificateResponse, WorkerResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Action } from '../../../../components/UI/Sheet/Sheet.styles';
import { Sheet } from '../../../../components/UI/Sheet/Sheet';
import { FormFace } from '../../../../components/UI/FormFace/FormFace';
import { LONGEST, NO_ANSWERS, answersOf, fileProblem, isRealDate, longDate, nextNeed, peopleOf, withEnd, withStart, withYears, type CertificateAnswers, type Part, type Person } from './certificateRules';
import { KINDS, kindOf } from './kinds';
import { WhoPicker } from './WhoPicker';
import * as S from './AddCertificate.styles';
import { firstName } from '../../../../utils/words';

interface AddCertificateProps {
  /** Whose it is, when that is already known. Without one it is asked. */
  worker?: WorkerResponse;
  /** Workers adding their own */
  self?: boolean;
  /** A certificate of their own to change. The server keeps its file and its kind. */
  certificate?: CertificateResponse;
  onSaved: () => void;
  onView: (row: { raw: CertificateResponse }) => void;
  onClose: () => void;
}

const LENGTHS = [
  { years: 1, name: '1 year' },
  { years: 2, name: '2 years' },
  { years: 3, name: '3 years' },
  { years: 5, name: '5 years' },
  { years: 0, name: 'No end date' },
];

/** Adding a certificate. The dark card fills in while the questions are answered. */
export const AddCertificate: React.FC<AddCertificateProps> = ({ worker, self = false, certificate, onSaved, onView, onClose }) => {
  const id = useId();
  const { showSuccess, showError } = useSnackbar();
  const start = useMemo(() => (certificate ? answersOf(certificate) : NO_ANSWERS), [certificate]);
  const [answers, setAnswers] = useState<CertificateAnswers>(start);
  const [person, setPerson] = useState<Person>();
  const [file, setFile] = useState<File | null>(null);
  const [picture, setPicture] = useState('');
  const [over, setOver] = useState(false);
  const [more, setMore] = useState(Boolean(certificate?.issuingAuthority));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<CertificateResponse | null>(null);
  const [asking, setAsking] = useState(false);
  // State is a render behind, so a double click would get past it
  const busyRef = useRef(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const partRefs = useRef<Partial<Record<Part, HTMLElement | null>>>({});

  const choose = !worker && !self && !certificate;
  const team = useQuery({ ...queries.workers(), enabled: choose });
  const people = useMemo(() => peopleOf(team.data ?? []), [team.data]);

  useEffect(() => {
    if (!file?.type.startsWith('image/')) return setPicture('');
    const url = URL.createObjectURL(file);
    setPicture(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const set = (change: Partial<CertificateAnswers>) => setAnswers((now) => ({ ...now, ...change }));
  const who = worker ?? person?.worker;
  const whoName = worker?.name || person?.name || '';
  const first = firstName(whoName);
  const need = nextNeed({ answers, hasWorker: !choose || Boolean(person), hasFile: Boolean(certificate || file), before: certificate });
  const kind = kindOf(answers.type);
  const ends = isRealDate(answers.end);
  const changed = JSON.stringify(answers) !== JSON.stringify(start) || Boolean(file || person);

  const takeFile = (given?: File | null) => {
    if (!given) return;
    const problem = fileProblem(given);
    if (problem) showError(problem);
    else setFile(given);
  };

  const close = () => {
    if (saving) return;
    if (changed && !saved) setAsking(true);
    else onClose();
  };

  const save = async () => {
    if (busyRef.current) return;
    if (need) {
      if (need.part === 'file') fileRef.current?.click();
      else {
        const part = partRefs.current[need.part];
        part?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        part?.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true });
      }
      return;
    }
    if (certificate && !changed) return onClose();
    busyRef.current = true;
    setSaving(true);
    const details = { name: answers.name.trim(), issueDate: answers.start || undefined, expiryDate: answers.end || undefined };
    const by = answers.by.trim();
    try {
      if (certificate) {
        await certificateService.updateMyCertificate(certificate.id, { ...details, issuingAuthority: by });
        showSuccess('Certificate changed');
        onSaved();
        onClose();
        return;
      }
      const payload = { ...details, file: file!, type: answers.type, issuingAuthority: by || undefined, customTypeLabel: answers.type === CertificateType.Other ? answers.kind.trim() : undefined };
      const { data } = self ? await certificateService.uploadMyCertificate(payload) : await certificateService.uploadWorkerCertificate(who!.id!, payload);
      setSaved(data);
      onSaved();
    } catch (error) {
      showError(extractErrorMessage(error, "The certificate wasn't saved. Try again."));
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  };

  const again = () => {
    setSaved(null);
    setAnswers(NO_ANSWERS);
    setFile(null);
    setMore(false);
  };

  const input = (part: Part) => (element: HTMLElement | null) => {
    partRefs.current[part] = element;
  };

  return (
    <Sheet open labelledBy={`${id}-title`} width={1040} onClose={close}>
      <S.Frame
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        onDragOver={(e) => {
          if (certificate || saved || !e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
        onDrop={(e) => {
          if (certificate || saved) return;
          e.preventDefault();
          setOver(false);
          takeFile(e.dataTransfer.files[0]);
        }}
      >
        <S.Card $over={over}>
          <div className="who">
            {who ? <FormFace worker={who} id={who.id} name={whoName} size={48} /> : !self && !certificate && <i />}
            <span>{whoName || (self || certificate ? 'Your certificate' : 'Nobody yet')}</span>
          </div>
          <div className="middle">
            <div>
              <S.Seal key={answers.type}>
                <kind.Icon />
              </S.Seal>
              <div className="kind">{(answers.type === CertificateType.Other && answers.kind.trim()) || kind.full}</div>
              <div className="name">{answers.name.trim() || 'No name yet'}</div>
            </div>
            <div className="until">
              {ends ? 'Good until' : answers.years === 0 ? 'Good' : 'Ends'}
              <b className={ends || answers.years === 0 ? 'set' : undefined}>{ends ? longDate(answers.end) : answers.years === 0 ? 'for ever' : 'Not set'}</b>
            </div>
          </div>
          {!certificate && (
            <>
              <S.FileButton type="button" $has={Boolean(file)} disabled={Boolean(saved) || saving} onClick={() => fileRef.current?.click()}>
                {picture ? <img src={picture} alt="" onError={() => setPicture('')} /> : file ? <InsertDriveFileRoundedIcon /> : <UploadFileRoundedIcon />}
                <span>{file ? file.name : over ? 'Let go to add it' : 'Add the photo or file'}</span>
                {file && !saved && <u>Change</u>}
              </S.FileButton>
              <input
                ref={fileRef}
                type="file"
                hidden
                aria-label="Certificate file"
                onChange={(e) => {
                  takeFile(e.target.files?.[0]);
                  // The same file can be picked again after it was changed
                  e.target.value = '';
                }}
              />
            </>
          )}
        </S.Card>

        <S.Side>
          {saved ? (
            <>
              <S.Saved role="status">
                <span className="tick">
                  <CheckRoundedIcon />
                </span>
                <h2 id={`${id}-title`}>{first ? `${saved.name || answers.name} is saved for ${first}` : `${saved.name || answers.name} is saved`}</h2>
                <p>{ends ? `It is good until ${longDate(answers.end)}.${self ? '' : ' Your dashboard tells you in the last 30 days.'}` : 'It has no end date.'}</p>
                <div className="next">
                  <Action
                    type="button"
                    $look="ink"
                    onClick={() => {
                      onClose();
                      onView({ raw: saved });
                    }}
                  >
                    Open it
                  </Action>
                  <Action type="button" onClick={again}>
                    Add another
                  </Action>
                  <Action type="button" onClick={onClose}>
                    Done
                  </Action>
                </div>
              </S.Saved>
            </>
          ) : (
            <>
              <S.Head>
                <h2 id={`${id}-title`}>{certificate ? 'Change your certificate' : 'Add a certificate'}</h2>
                <S.Round type="button" aria-label="Close" disabled={saving} onClick={close}>
                  <CloseRoundedIcon />
                </S.Round>
              </S.Head>
              <S.Questions>
                {choose && (
                  <S.Question ref={input('worker')}>
                    <h3>Who is it for?</h3>
                    {team.isPending ? (
                      <Loader />
                    ) : !team.data ? (
                      <LoadFailed what="your workers" onRetry={() => void team.refetch()} />
                    ) : people.length ? (
                      <WhoPicker people={people} picked={person} onPick={setPerson} />
                    ) : (
                      'You have no workers yet. Add one on the All team members page first.'
                    )}
                  </S.Question>
                )}
                <S.Question>
                  <h3>What is it?</h3>
                  {!certificate && (
                    <S.Choices role="group" aria-label="Kind of certificate">
                      {KINDS.map(({ type, name, Icon }) => (
                        <S.Choice key={type} type="button" $on={answers.type === type} aria-pressed={answers.type === type} onClick={() => set({ type })}>
                          <Icon />
                          {name}
                        </S.Choice>
                      ))}
                    </S.Choices>
                  )}
                  {answers.type === CertificateType.Other && !certificate && (
                    <div className="next" ref={input('kind')}>
                      <S.Field value={answers.kind} placeholder="What kind? Like Confined space" inputProps={{ 'aria-label': 'Kind', maxLength: LONGEST.kind }} onChange={(e) => set({ kind: e.target.value })} />
                    </div>
                  )}
                  <div className="next" ref={input('name')}>
                    <S.Field value={answers.name} placeholder="Name it, like Gas Safe or First aid" inputProps={{ 'aria-label': 'Certificate name', maxLength: LONGEST.name }} onChange={(e) => set({ name: e.target.value })} />
                  </div>
                </S.Question>
                <S.Question ref={input('dates')}>
                  <h3>When does it end?</h3>
                  <S.Pair>
                    <S.Ask>
                      <span>Start date</span>
                      <S.Field type="date" value={answers.start} onChange={(e) => setAnswers((now) => withStart(now, e.target.value))} />
                    </S.Ask>
                    <S.Ask>
                      <span>End date</span>
                      <S.Field type="date" value={answers.end} onChange={(e) => setAnswers((now) => withEnd(now, e.target.value))} />
                    </S.Ask>
                  </S.Pair>
                  <S.Choices className="next" role="group" aria-label="How long it lasts">
                    {LENGTHS.filter(({ years }) => years || !certificate?.expiryDate).map(({ years, name }) => (
                      <S.Choice key={years} type="button" $on={answers.years === years} aria-pressed={answers.years === years} onClick={() => setAnswers((now) => withYears(now, years))}>
                        {name}
                      </S.Choice>
                    ))}
                  </S.Choices>
                </S.Question>
                {more ? (
                  <S.Ask>
                    <span>Who gave it</span>
                    <S.Field value={answers.by} placeholder="Like Gas Safe Register" inputProps={{ maxLength: LONGEST.by }} onChange={(e) => set({ by: e.target.value })} />
                  </S.Ask>
                ) : (
                  <S.More type="button" onClick={() => setMore(true)}>
                    Add who gave it
                  </S.More>
                )}
              </S.Questions>
              <S.Foot>
                <S.Save type="submit" $ready={!need} aria-disabled={Boolean(need) || saving}>
                  {saving ? 'Saving' : need ? need.text : certificate ? 'Save' : first ? `Save for ${first}` : 'Save'}
                </S.Save>
              </S.Foot>
            </>
          )}
        </S.Side>
      </S.Frame>
      <AskDialog
        open={asking}
        title={certificate ? 'Leave without saving?' : 'Stop adding this certificate?'}
        text="What you filled in is not saved."
        onClose={() => setAsking(false)}
        choices={[
          { label: 'Go on', look: 'main', onPick: () => setAsking(false) },
          { label: 'Leave', look: 'danger', onPick: onClose },
        ]}
      />
    </Sheet>
  );
};
