import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Drawer, Skeleton, useMediaQuery } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCurrentMinute } from '../../../../hooks/useCurrentMinute';
import { getInitials } from '../../../../utils/getInitials';
import { DARK_CARDS, DEFAULT_QUICK_ACTIONS, DEFAULT_WIDGETS, FULL_CARDS, boxOf, type BoxId, type CardId, type QuickActionId, type WidgetConfig, type WidgetId } from '../../dashboardPreferences';
import { useDashboardPreferences, useMigrateLegacyPreferences } from '../../dashboardQueries';
import { LiveJobLocationsWidget } from '../Dashboard';
import { BoxGrid } from './BoxGrid';
import { BusyDays, Certificates, FormsNow, Happened, JobsNow, MissingDetails, TimeOff, Tools } from './boxes';
import { CardInside } from './cards';
import { ClockPanel } from './ClockPanel';
import { FlowStage } from './Flow';
import { type Attention } from './homeRules';
import { hasNobody, isOpenJob } from '../../../../utils/openJobs';
import { Loading } from './homeParts';
import { Invoiced, Quotes } from './MoneyParts';
import { Organise } from './Organise';
import { JobPicker, QuickRow, type PickId } from './QuickRow';
import { TeamToday } from './Team';
import { useHome } from './useHome';
import * as S from './Home.styles';

/** "Missing details" opens like a box but is reached from the green panel */
type Opened = BoxId | 'missing';

const NEEDS_SHOWN = 3;
const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening');

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { showSuccess } = useSnackbar();
  const now = useCurrentMinute();
  const home = useHome(now);
  const { widgets, quickActions, isReady, update } = useDashboardPreferences();
  useMigrateLegacyPreferences();

  const phone = useMediaQuery('(max-width: 599.95px)');
  const narrow = useMediaQuery('(max-width: 1199.95px)');
  const stage = useRef<HTMLElement>(null);
  const [opened, setOpened] = useState<Opened>();
  const [sheet, setSheet] = useState(false);
  const [organising, setOrganising] = useState(false);
  const [pick, setPick] = useState<PickId | null>(null);

  const boxes = widgets.filter(({ id }) => id.startsWith('box_'));
  const cards = widgets.filter(({ id, visible }) => visible && !id.startsWith('box_')) as (WidgetConfig & { id: CardId })[];
  const firstBox = boxes.find((box) => box.visible);
  const open: Opened = opened ?? (firstBox ? boxOf(firstBox.id) : 'team');
  const failed = home.failed.length > 0;
  const nobody = (home.jobs ?? []).filter((job) => isOpenJob(job) && hasNobody(job)).length;
  const late = home.stages.reduce((sum, one) => sum + one.late, 0);

  const show = (box: Opened) => {
    setOpened(box);
    if (phone) return setSheet(true);
    // On a tablet the box opens under the small ones, which can be out of sight
    const place = stage.current?.getBoundingClientRect();
    if (place && (place.top > window.innerHeight - 260 || place.top < 0)) stage.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const answer = ({ box, path }: Attention) => {
    if (box === 'nobody') setPick('choose_worker');
    else if (box) show(box);
    else if (path) navigate(path);
  };

  const toggleWidget = (id: WidgetId) => {
    const last = Math.max(...widgets.map((widget) => widget.order)) + 1;
    // A card someone adds goes after the ones they already have
    update({ widgets: widgets.map((widget) => (widget.id === id ? { ...widget, visible: !widget.visible, ...(!widget.visible && !id.startsWith('box_') && { order: last }) } : widget)) });
  };
  const toggleAction = (id: QuickActionId) => update({ quickActions: quickActions.map((action) => (action.id === id ? { ...action, visible: !action.visible } : action)) });
  const move = (at: number, by: 1 | -1) => {
    const [one, other] = [cards[at], cards[at + by]];
    update({ widgets: widgets.map((widget) => (widget.id === one.id ? { ...widget, order: other.order } : widget.id === other.id ? { ...widget, order: one.order } : widget)) });
  };
  const reset = () => {
    update({ widgets: DEFAULT_WIDGETS, quickActions: DEFAULT_QUICK_ACTIONS });
    showSuccess('Your dashboard is back as it was');
  };

  const inside = (box: Opened) => {
    switch (box) {
      case 'team': return <TeamToday team={home.team} failed={failed} now={now} onGiveJob={() => setPick('choose_worker')} />;
      case 'jobs': return <JobsNow jobs={home.jobs} running={home.stats?.inProgress} failed={failed} />;
      case 'flow': return <FlowStage />;
      case 'map': return <S.Frameless $fill><LiveJobLocationsWidget onViewFullMap={() => navigate('/company/maps')} /></S.Frameless>;
      case 'invoiced': return <Invoiced now={now} short={phone} more />;
      case 'quotes': return <Quotes money={home.money} failed={failed} />;
      case 'days': return <BusyDays weeks={home.weeks} jobs={home.jobs} failed={failed} more />;
      case 'happened': return <Happened />;
      case 'tools': return <Tools tools={home.tools} failed={failed} />;
      case 'forms': return <FormsNow />;
      case 'certificates': return <Certificates list={home.certificates} failed={failed} />;
      case 'off': return <TimeOff leave={home.leave} failed={failed} now={now} />;
      case 'missing': return <MissingDetails missing={home.missing} jobs={home.jobs} />;
    }
  };
  const night = open === 'team' || open === 'quotes';
  const { profile, stats, todo } = home;
  // Dark parts sit on the page's own colours, so the words inside need the dark set
  const darkWords = { '--ink': '#fff', '--mut': '#AEB8BE', '--soft': 'rgba(255,255,255,.08)', '--line': 'rgba(255,255,255,.14)' } as React.CSSProperties;

  return (
    <S.Around>
      <S.Head>
        <S.Company onClick={() => navigate('/company/profile')} aria-label={`${profile?.name ?? 'Your company'}, open your company page`}>
          {home.profileLoading ? <Skeleton variant="rounded" width={58} height={58} sx={{ borderRadius: '15px', flex: 'none' }} /> : (
            <S.Logo $picture={Boolean(profile?.logoUrl)}>{profile?.logoUrl ? <img src={profile.logoUrl} alt="" /> : getInitials(profile?.name, 'W')}</S.Logo>
          )}
          <S.Names>
            <h1>{home.profileLoading ? <Skeleton width={200} /> : profile?.name || 'Your company'}</h1>
            <p>{greeting(now.getHours())}</p>
          </S.Names>
        </S.Company>
        {stats && (
          <S.Facts>
            <span><b>{stats.inProgress ?? 0}</b>running</span>
            {late > 0 && <span className="late"><b>{late}</b>late</span>}
            {nobody > 0 && <span><b>{nobody}</b>with nobody</span>}
            <span><b>{stats.newJobs ?? 0}</b>new</span>
            <span><b>{stats.completed ?? 0}</b>finished</span>
          </S.Facts>
        )}
        <S.HeadButtons>
          <S.Btn type="button" $look={organising ? 'lime' : 'plain'} aria-pressed={organising} disabled={!isReady} onClick={() => setOrganising(!organising)}><TuneRoundedIcon />{organising ? 'Done' : 'Organise'}</S.Btn>
          <S.Btn type="button" onClick={() => navigate('/company/jobs/new')}><AddRoundedIcon />New job</S.Btn>
        </S.HeadButtons>
      </S.Head>

      {failed && (
        <Alert severity="warning" sx={{ mb: 2, borderRadius: '16px', alignItems: 'center' }} action={<S.Btn type="button" $look="plain" $size={40} onClick={() => home.failed.forEach((query) => void query.refetch())}>Try again</S.Btn>}>
          Some of this page couldn’t load. Check your connection.
        </Alert>
      )}

      {isReady && <QuickRow actions={quickActions.filter((action) => action.visible)} jobs={home.jobs} onPick={setPick} />}

      <S.Screen>
        <S.Side>
          <ClockPanel now={now} />
          <S.Needs aria-label="Needs you">
            {todo.length > 0 ? (
              <>
                <h2><span>{todo.length}</span>{todo.length === 1 ? 'thing needs you' : 'things need you'}</h2>
                <S.NeedList>
                  {todo.slice(0, NEEDS_SHOWN).map((one) => (
                    <li key={one.id}>
                      <span><b>{one.title}</b><small>{one.detail}</small></span>
                      <S.Btn as="button" type="button" $size={44} onClick={() => answer(one)}>{one.button}</S.Btn>
                    </li>
                  ))}
                </S.NeedList>
              </>
            ) : home.todoReady ? (
              <S.Calm>{!failed && <CheckCircleRoundedIcon />}<span>{failed ? 'Some things didn’t load.' : 'Nothing needs you right now.'}</span></S.Calm>
            ) : <Loading rows={3} />}
            {home.missing.length > 0 && <S.MissingButton onClick={() => show('missing')}><span>Missing details</span><em>{home.missing.length}</em><ChevronRightRoundedIcon /></S.MissingButton>}
          </S.Needs>
        </S.Side>

        {/* Nothing shows until the saved choices are here, so a hidden box never flashes or asks for data */}
        {isReady && <BoxGrid home={home} boxes={boxes} open={phone ? undefined : open} organising={organising} onOpen={show} onToggle={toggleWidget} />}
        {isReady && !phone && (
          <S.Stage key={open} ref={stage} $night={night} $bare={open === 'map'} style={night ? darkWords : undefined}>{inside(open)}</S.Stage>
        )}
      </S.Screen>

      {organising && <Organise widgets={widgets} actions={quickActions} onCard={toggleWidget} onAction={toggleAction} onReset={reset} onDone={() => { setOrganising(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}

      {isReady && cards.length > 0 && (
        <S.Cards>
          {cards.map(({ id, label }, i) => {
            const dark = DARK_CARDS.includes(id);
            return (
              <S.Panel key={id} $night={dark} $full={FULL_CARDS.includes(id)} $edit={organising} aria-label={label}>
                {organising && (
                  <S.PanelBar>
                    <b>{label}</b>
                    <S.Btn type="button" $look="soft" $size={44} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${label} up`}><ArrowUpwardRoundedIcon /></S.Btn>
                    <S.Btn type="button" $look="soft" $size={44} disabled={i === cards.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${label} down`}><ArrowDownwardRoundedIcon /></S.Btn>
                    <S.Btn type="button" $look="warn" $size={44} onClick={() => toggleWidget(id)} sx={{ whiteSpace: 'nowrap' }}>Take off</S.Btn>
                  </S.PanelBar>
                )}
                <S.PanelIn style={dark ? darkWords : undefined}>
                  <CardInside id={id} home={home} now={now} short={narrow} onInvoice={() => setPick('make_invoice')} onWorker={() => setPick('choose_worker')} />
                </S.PanelIn>
              </S.Panel>
            );
          })}
        </S.Cards>
      )}

      <Drawer anchor="bottom" open={phone && sheet} onClose={() => setSheet(false)} slotProps={{ paper: { sx: { height: '100dvh', borderRadius: 0, backgroundImage: 'none' } } }}>
        <S.Sheet $night={night} role="dialog" aria-modal="true" aria-label={boxes.find((box) => boxOf(box.id) === open)?.label ?? 'Missing details'}>
          <S.SheetBack type="button" onClick={() => setSheet(false)}><ArrowBackRoundedIcon />Back</S.SheetBack>
          <S.SheetIn style={night ? darkWords : undefined}>{inside(open)}</S.SheetIn>
        </S.Sheet>
      </Drawer>

      <JobPicker pick={pick} jobs={home.jobs} failed={failed} onClose={() => setPick(null)} />
    </S.Around>
  );
};
