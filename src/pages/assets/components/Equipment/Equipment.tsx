import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMediaQuery, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import type { AssetResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { Page } from '../../../../components/UI/WidePage/WidePage.styles';
import { EquipmentForm } from './EquipmentForm';
import { daysLate, groupsWithCounts, placesOf, searchTools, type Tool } from './holdings';
import { MoveSheet } from './MoveSheet';
import { PlaceCard } from './PlaceCard';
import { Sheet } from '../../../../components/UI/Sheet/Sheet';
import { ToolPicture } from './ToolPicture';
import { useGroups } from './useGroups';
import { useMoveTool } from './useMoveTool';
import { useTools } from './useTools';
import * as S from './Equipment.styles';

const HERE_SHOWN = { phone: 12, computer: 28 };
const PLACES_SHOWN = 12;

/** Every tool the company has: the ones that are here, and who has the rest. */
export const Equipment: React.FC = () => {
  const navigate = useNavigate();
  const { breakpoints } = useTheme();
  const phone = useMediaQuery(breakpoints.down('sm'));
  const compact = useMediaQuery(breakpoints.down('lg'));
  const [params, setParams] = useSearchParams();
  const { data: groupList = [] } = useQuery(queries.assetGroups());
  const move = useMoveTool();

  const [groupId, setGroupId] = useState<number | null>(null);
  const [text, setText] = useState('');
  const { assets, holders, here, out, jobs, workers, findingHolders, outCount, unchecked, checkMore } = useTools(text);
  const [side, setSide] = useState<'here' | 'out'>('here');
  const [allHere, setAllHere] = useState(false);
  const [allPlaces, setAllPlaces] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [form, setForm] = useState<{ asset?: AssetResponse } | null>(null);
  const [pickingGroup, setPickingGroup] = useState(false);
  const { askName, openMenu, windows } = useGroups(assets.data ?? [], setGroupId);

  // The dashboard links here to add a tool
  const wantsNew = params.get('openAddModal') === 'true';
  const loaded = assets.data !== undefined;
  useEffect(() => {
    if (!wantsNew || !loaded) return;
    setForm({});
    setParams({}, { replace: true });
  }, [wantsNew, loaded, setParams]);

  const groups = useMemo(() => groupsWithCounts(groupList, assets.data ?? []), [groupList, assets.data]);
  const group = groups.find((g) => g.id === groupId);
  const pick = (tools: Tool[]) => searchTools(group ? tools.filter((tool) => tool.asset.groupId === group.id) : tools, text, workers);
  const hereNow = pick(here);
  const outNow = pick(out);
  const places = placesOf(outNow, jobs, workers);
  const someLate = out.some((tool) => daysLate(tool.assignment) > 0) || places.some((place) => place.finished);
  const opened = openId === null ? undefined : [...here, ...out].find((tool) => tool.asset.id === openId);

  const narrowed = Boolean(group || text.trim());
  const hereLimit = allHere ? Infinity : HERE_SHOWN[phone ? 'phone' : 'computer'];
  const placeLimit = allPlaces ? Infinity : PLACES_SHOWN;
  const workerOf = (id?: number) => workers.find((worker) => worker.id === id);

  if (assets.isPending) {
    return (
      <Page aria-busy="true" aria-label="Loading your equipment">
        <S.Quiet className="busy" sx={{ minHeight: 260 }} />
      </Page>
    );
  }
  if (!assets.data) {
    return (
      <Page>
        <S.Quiet>
          <b>Couldn’t load your equipment.</b>
          <S.Action onClick={() => void assets.refetch()}>Try again</S.Action>
        </S.Quiet>
      </Page>
    );
  }

  const add = (
    <S.Action $look="ink" className={phone ? 'round' : undefined} aria-label="Add equipment" onClick={() => setForm({})}>
      <AddRoundedIcon />
      {!phone && 'Add equipment'}
    </S.Action>
  );
  const windowsOnTop = (
    <>
      {windows}
      {form && <EquipmentForm asset={form.asset} groupId={groupId} onClose={() => setForm(null)} />}
    </>
  );

  if (assets.data.length === 0) {
    return (
      <Page>
        <S.Bar>
          <div className="title">
            <h1>Equipment</h1>
          </div>
        </S.Bar>
        <S.Shelf>
          <p className="none">
            Add your drills, ladders and machines here. Then you always know who has what, and when it should be back.
          </p>
          <S.Action $look="lime" onClick={() => setForm({})}>
            <AddRoundedIcon />
            Add your first tool
          </S.Action>
        </S.Shelf>
        <S.Foot>
          <S.TextButton onClick={() => navigate('/company/assets?tab=old')}>Old equipment</S.TextButton>
        </S.Foot>
        {windowsOnTop}
      </Page>
    );
  }

  const shelf = (
    <S.Shelf aria-label="Workshop">
      <header>
        <div>
          <h2>Workshop</h2>
          <p>Ready to go</p>
        </div>
        <b>{hereNow.length}</b>
      </header>
      {hereNow.length === 0 ? (
        <p className="none">{text.trim() ? 'Nothing here matches your search.' : group ? `No ${group.name} here right now.` : 'Everything is out.'}</p>
      ) : (
        <S.Tools>
          {hereNow.slice(0, hereLimit).map((tool) => (
            <li key={tool.asset.id}>
              <S.Tool $onDark onClick={() => setOpenId(tool.asset.id!)}>
                <ToolPicture name={tool.asset.name} attachments={tool.asset.attachments} tone="dark" size={phone ? 82 : 104} />
                <b>{tool.asset.name}</b>
              </S.Tool>
            </li>
          ))}
        </S.Tools>
      )}
      {hereNow.length > hereLimit && <S.ShowAll onClick={() => setAllHere(true)}>Show all {hereNow.length}</S.ShowAll>}
    </S.Shelf>
  );

  const outside = (
    <S.Places>
      {findingHolders ? (
        <S.Quiet className="busy" aria-busy="true" aria-label="Finding who has the rest" />
      ) : holders.isError && !holders.data ? (
        <S.Quiet>
          <b>Couldn’t find who has the rest.</b>
          <S.Action onClick={() => void holders.refetch()}>Try again</S.Action>
        </S.Quiet>
      ) : places.length === 0 ? (
        <S.Quiet>{text.trim() ? 'Nothing that is out matches your search.' : group ? `No ${group.name} are out.` : 'Nothing is out. Everything is here.'}</S.Quiet>
      ) : (
        places.slice(0, placeLimit).map((place) => (
          <PlaceCard key={place.key} place={place} worker={workerOf(place.workerId)} compact={compact} busy={move.busy} onTool={(tool) => setOpenId(tool.asset.id!)} onBringBack={(tools) => void move.bringBack(tools)} />
        ))
      )}
      {unchecked > 0 && places.length <= placeLimit && !findingHolders && (
        <S.Action disabled={holders.isFetching} onClick={checkMore} sx={{ gridColumn: '1 / -1' }}>
          {holders.isFetching ? 'Finding who has them…' : `Show more tools that are out (${unchecked} left)`}
        </S.Action>
      )}
      {places.length > placeLimit && (
        <S.Action onClick={() => setAllPlaces(true)} sx={{ gridColumn: '1 / -1' }}>
          Show {places.length - placeLimit} more
        </S.Action>
      )}
    </S.Places>
  );

  return (
    <Page>
      <S.Bar>
        <div className="title">
          <h1>Equipment</h1>
          <p>Tap a tool to hand it out or bring it back.</p>
        </div>
        <S.Search
          placeholder="Find a tool or a person"
          value={text}
          onChange={(e) => setText(e.target.value)}
          startAdornment={<SearchRoundedIcon fontSize="small" />}
          inputProps={{ 'aria-label': 'Find a tool or a person', type: 'search' }}
        />
        {add}
      </S.Bar>

      {phone ? (
        <>
          <S.Switch>
            <S.Side $on={side === 'here'} aria-pressed={side === 'here'} onClick={() => setSide('here')}>
              Here <span>{hereNow.length}</span>
            </S.Side>
            <S.Side $on={side === 'out'} aria-pressed={side === 'out'} onClick={() => setSide('out')}>
              Out <span>{narrowed ? outNow.length : outCount}</span>
              {someLate && <i role="img" aria-label="Something should be back" />}
            </S.Side>
          </S.Switch>
          <S.GroupPick aria-haspopup="dialog" onClick={() => setPickingGroup(true)}>
            <span>{group?.name ?? 'Everything'}</span>
            <ExpandMoreRoundedIcon />
          </S.GroupPick>
          {side === 'here' ? shelf : outside}
        </>
      ) : (
        <>
          <S.Groups role="group" aria-label="Groups">
            <S.Group $on={!group} aria-pressed={!group} onClick={() => setGroupId(null)}>
              Everything
            </S.Group>
            {groups.map((g) => (
              <S.Group key={g.id} $on={g.id === groupId} aria-pressed={g.id === groupId} onClick={() => setGroupId(g.id)}>
                {g.name}
              </S.Group>
            ))}
            {group && (
              <S.Group className="round" aria-label={`Change the group ${group.name}`} aria-haspopup="menu" onClick={(e) => openMenu(e.currentTarget, group)}>
                <MoreHorizRoundedIcon />
              </S.Group>
            )}
            <S.Group className="round" aria-label="New group" onClick={() => askName()}>
              <AddRoundedIcon />
            </S.Group>
          </S.Groups>
          {shelf}
          {outside}
        </>
      )}

      {!narrowed && (
        <S.Foot>
          <S.TextButton onClick={() => navigate('/company/assets?tab=old')}>Old equipment</S.TextButton>
        </S.Foot>
      )}

      {opened && !form && (
        <MoveSheet
          key={opened.asset.id}
          tool={opened}
          jobs={jobs}
          workers={workers}
          move={move}
          onEdit={() => setForm({ asset: opened.asset })}
          onSeeAll={() => navigate(`/company/assets/${opened.asset.id}/history`)}
          onClose={() => setOpenId(null)}
        />
      )}
      <Sheet open={pickingGroup} labelledBy="show-title" onClose={() => setPickingGroup(false)}>
        <S.Inside>
          <S.SheetHead>
            <h2 id="show-title">Show</h2>
            {group && (
              <S.TextButton aria-haspopup="menu" onClick={(e) => openMenu(e.currentTarget, group)}>
                Change this group
              </S.TextButton>
            )}
          </S.SheetHead>
          <S.Choices>
            {[{ id: null, name: 'Everything', count: assets.data.length }, ...groups].map((g) => (
              <S.Choice
                key={g.id ?? 'all'}
                $on={g.id === (group?.id ?? null)}
                aria-pressed={g.id === (group?.id ?? null)}
                onClick={() => {
                  setGroupId(g.id);
                  setPickingGroup(false);
                }}
              >
                <b>{g.name}</b>
                <small>{g.count}</small>
              </S.Choice>
            ))}
            <S.Choice
              className="new"
              onClick={() => {
                setPickingGroup(false);
                askName();
              }}
            >
              <AddRoundedIcon />
              New group
            </S.Choice>
          </S.Choices>
        </S.Inside>
      </Sheet>
      {windowsOnTop}
    </Page>
  );
};
