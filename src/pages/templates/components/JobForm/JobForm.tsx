import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Menu, MenuItem } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { queries } from '../../../../services/queries';
import type { JobTemplateResponse } from '../../../../services/api';
import { Action, Quiet, TextButton } from '../../../assets/components/Equipment/Equipment.styles';
import { Page } from '../../../forms/components/TrafficLight/TrafficLight.styles';
import { menuPaper } from '../../../workflows/components/WorkflowLibrary/WorkflowLibrary.styles';
import { AddBoxSheet } from './AddBoxSheet';
import { boxesFrom, moved, widths, type Box, type NewBox } from './boxes';
import { BoxSheet } from './BoxSheet';
import { FormPreview } from './FormPreview';
import { NameFormSheet } from './NameFormSheet';
import { TradePicker } from './TradePicker';
import { useJobForm } from './useJobForm';
import * as S from './JobForm.styles';

/** Which form is shown, kept in the address */
const LOOK = 'look';
/** Every new company gets this one, whatever its trade. While it's the only one, we ask about the trade first. */
const SAMPLE = 'Sample Drying Jobs';

/** The company's Add job form: what every job has, and the boxes it added itself. */
export const JobForm: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const list = useQuery(queries.jobTemplates());
  const forms = useMemo(() => list.data ?? [], [list.data]);
  const look = params.get(LOOK);
  const shown = forms.find((form) => String(form.id) === look) ?? forms.find((form) => form.default) ?? forms[0];
  const fields = useQuery({ ...queries.jobTemplateFields(shown?.id ?? 0), enabled: shown !== undefined });
  const boxes = useMemo(() => boxesFrom(fields.data ?? []), [fields.data]);
  const actions = useJobForm();

  const [picking, setPicking] = useState<'new' | 'fill' | null>(null);
  const [adding, setAdding] = useState(false);
  const [open, setOpen] = useState<number | NewBox | null>(null);
  const [asking, setAsking] = useState<{ box: Box } | { form: JobTemplateResponse } | null>(null);
  const [naming, setNaming] = useState(false);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [fresh, setFresh] = useState<string[]>([]);

  // The dashboard and the jobs page link here to make a new one
  const wantsNew = params.get('openAddModal') === 'true';
  useEffect(() => {
    if (!wantsNew) return;
    setPicking('new');
    setParams({}, { replace: true });
  }, [wantsNew, setParams]);

  const show = (id?: number) => {
    setFresh([]);
    setParams(id ? { [LOOK]: String(id) } : {}, { replace: true });
  };

  const onlySample = forms.length === 1 && forms[0].name === SAMPLE;
  const firstTime = forms.length === 0 || (onlySample && !look);
  const choosing = firstTime || picking !== null;

  // Going between the trades and the form starts at the top again
  const topRef = useRef<HTMLDivElement>(null);
  const wasChoosing = useRef(choosing);
  useEffect(() => {
    if (wasChoosing.current === choosing) return;
    wasChoosing.current = choosing;
    topRef.current?.scrollIntoView({ block: 'start' });
  }, [choosing]);

  if (list.isPending) return <Waiting />;
  if (!list.data) return <Failed what="your job forms" onRetry={() => void list.refetch()} />;

  if (choosing) {
    const filling = picking === 'fill' && shown !== undefined;
    const use = async (name: string, chosen: NewBox[]) => {
      if (filling) {
        if (!(await actions.add(shown.id!, boxes, chosen))) return;
        setFresh(chosen.map((box) => box.label));
      } else {
        const id = await actions.make(
          name,
          forms.map((form) => form.name ?? ''),
          chosen,
          firstTime
        );
        if (!id) return;
        show(id);
      }
      setPicking(null);
    };
    return (
      <Page ref={topRef} sx={{ scrollMarginTop: 80 }}>
        {!firstTime && (
          <S.Back onClick={() => setPicking(null)}>
            <ArrowBackRoundedIcon /> Back to your form
          </S.Back>
        )}
        <S.Head>
          <div>
            <h1>{firstTime ? 'What work do you do?' : 'What kind of work is it?'}</h1>
            <p>Tap one and your job form is made for you</p>
          </div>
        </S.Head>
        <TradePicker askName={!firstTime && !filling} busy={actions.busy} onUse={(name, chosen) => void use(name, chosen)} />
        {onlySample && firstTime && (
          <S.Skip>
            <TextButton onClick={() => show(forms[0].id)}>Look at the sample form instead</TextButton>
          </S.Skip>
        )}
      </Page>
    );
  }

  const form = shown!;
  const isDefault = Boolean(form.default);
  const at = typeof open === 'number' ? boxes.findIndex((box) => box.id === open) : -1;
  const openBox = typeof open === 'number' ? boxes[at] : open;
  const add = async (box: NewBox) => {
    const saved = Boolean(await actions.add(form.id!, boxes, [box]));
    if (saved) setFresh((names) => [...names, box.label]);
    return saved;
  };

  return (
    <Page ref={topRef} sx={{ scrollMarginTop: 80 }}>
      <S.Narrow>
        <S.Head>
          <div>
            <h1>This is your Add job form</h1>
            <p>Need to write down something extra? Add a box for it.</p>
          </div>
          <Action $look="ink" onClick={() => navigate(`/company/jobs/new?template=${form.id}`)}>
            Start a job
          </Action>
        </S.Head>

        <S.Pills>
          {forms.map((one) => (
            <S.Pill key={one.id} $on={one === form} aria-pressed={one === form} onClick={() => show(one.id)}>
              {one.name}
            </S.Pill>
          ))}
          <S.RoundPill aria-label="New form for another kind of job" title="New form for another kind of job" onClick={() => setPicking('new')}>
            <AddRoundedIcon />
          </S.RoundPill>
        </S.Pills>

        {fields.isPending ? (
          <Quiet className="busy" aria-busy="true" aria-label="Loading the form" sx={{ minHeight: 420 }} />
        ) : !fields.data ? (
          <Failed inside what="this form" onRetry={() => void fields.refetch()} />
        ) : (
          <S.Paper key={form.id} aria-label={form.name}>
            <FormPreview boxes={boxes} wide={widths(boxes)} fresh={fresh} onOpen={(box) => setOpen(box.id)} />
            {boxes.length === 0 && (
              <S.Empty>
                <p>None yet.</p>
                <Action onClick={() => setPicking('fill')}>Pick ready-made ones for your work</Action>
              </S.Empty>
            )}
            <S.AddArea>
              <S.AddButton onClick={() => setAdding(true)}>
                <AddRoundedIcon /> Add a box
              </S.AddButton>
            </S.AddArea>
          </S.Paper>
        )}

        <S.Foot>
          {isDefault ? (
            <span>New jobs start with this form.</span>
          ) : (
            <TextButton disabled={actions.busy} onClick={() => void actions.useForNewJobs(form)}>
              Use this form for new jobs
            </TextButton>
          )}
          <Action className="round" aria-label="More" title="More" aria-haspopup="menu" onClick={(event) => setMenu(event.currentTarget)}>
            <MoreHorizRoundedIcon />
          </Action>
        </S.Foot>
      </S.Narrow>

      <Menu anchorEl={menu} open={menu !== null} onClose={() => setMenu(null)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} transformOrigin={{ vertical: 'bottom', horizontal: 'right' }} slotProps={{ paper: { sx: menuPaper } }}>
        <MenuItem
          onClick={() => {
            setMenu(null);
            setNaming(true);
          }}
        >
          Change the name
        </MenuItem>
        <MenuItem
          disabled={!fields.data}
          onClick={() => {
            setMenu(null);
            void actions
              .make(
                form.name ?? '',
                forms.map((one) => one.name ?? ''),
                boxes,
                false,
                form.description
              )
              .then((id) => id && show(id));
          }}
        >
          Copy
        </MenuItem>
        <MenuItem
          className="danger"
          onClick={() => {
            setMenu(null);
            setAsking({ form });
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      {adding && (
        <AddBoxSheet
          there={boxes.map((box) => box.label)}
          busy={actions.busy}
          onAdd={add}
          onNeedsChoices={(box) => {
            setAdding(false);
            setOpen(box);
          }}
          onClose={() => setAdding(false)}
        />
      )}
      {openBox && (
        <BoxSheet
          key={typeof open === 'number' ? open : 'new'}
          box={openBox}
          others={boxes.filter((box) => box !== openBox).map((box) => box.label)}
          first={at === 0}
          last={at === boxes.length - 1}
          busy={actions.busy}
          onSave={(now) => void (at >= 0 ? actions.change(form.id!, boxes[at], now, at) : add(now)).then((saved) => saved && setOpen(null))}
          onMove={(by) => void actions.reorder(form.id!, moved(boxes, boxes[at].id, by))}
          onTakeOff={() => setAsking({ box: boxes[at] })}
          onClose={() => setOpen(null)}
        />
      )}
      {naming && (
        <NameFormSheet
          now={form.name ?? ''}
          others={forms.filter((one) => one !== form).map((one) => one.name ?? '')}
          onSave={async (name) => Boolean(await actions.rename(form, name))}
          onClose={() => setNaming(false)}
        />
      )}
      <AskDialog
        open={asking !== null}
        title={!asking ? '' : 'box' in asking ? `Take “${asking.box.label}” off?` : asking.form.default ? 'New jobs start with this form' : `Delete “${asking.form.name}”?`}
        text={
          !asking
            ? undefined
            : 'box' in asking
              ? 'New jobs won’t have it. Jobs that already have an answer in it keep it.'
              : asking.form.default
                ? 'So it can’t be deleted. Pick another form for new jobs first.'
                : 'The form and its boxes are deleted. You can’t get them back.'
        }
        choices={
          !asking
            ? []
            : 'form' in asking && asking.form.default
              ? [{ label: 'OK', look: 'main', onPick: () => setAsking(null) }]
              : [
                  { label: 'Keep it', look: 'plain', onPick: () => setAsking(null) },
                  {
                    label: 'box' in asking ? 'Take it off' : 'Delete',
                    look: 'danger',
                    onPick: async () => {
                      if ('box' in asking) {
                        if (await actions.takeOff(asking.box)) setOpen(null);
                      } else if (await actions.remove(asking.form)) show();
                      setAsking(null);
                    },
                  },
                ]
        }
        onClose={() => setAsking(null)}
      />
    </Page>
  );
};

const Waiting = () => (
  <Page>
    <Quiet className="busy" aria-busy="true" aria-label="Loading your job forms" sx={{ minHeight: 420 }} />
  </Page>
);

const Failed: React.FC<{ what: string; inside?: boolean; onRetry: () => void }> = ({ what, inside, onRetry }) => {
  const box = (
    <Quiet>
      <b>Couldn’t load {what}.</b>
      <Action onClick={onRetry}>Try again</Action>
    </Quiet>
  );
  return inside ? box : <Page>{box}</Page>;
};
