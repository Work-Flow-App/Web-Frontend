import React, { useMemo, useState } from 'react';
import { Button } from '../../../../components/UI/Button';
import { IconButton, Menu, MenuItem, CircularProgress, Tooltip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { getInitials } from '../../../../utils/getInitials';
import { copyToClipboard } from '../../../../utils/clipboard';
import { normName, type PartyKind, type PartyRecord } from './party';
import * as S from './PartyCard.styles';

// Kept under these names for the card's callers
export type { PartyKind } from './party';
export type PartyCardRecord = PartyRecord;

interface PartyCardKeys {
  name: string;
  telephone: string;
  mobile: string;
  email: string;
  address: string;
}

interface PartyCardProps {
  kind: PartyKind;
  /** The person linked to this job, or null when nobody is linked yet. */
  record: PartyCardRecord | null;
  addressText: string;
  /** Keys used by the parent's edit state (editingField / handleSaveField). */
  keys: PartyCardKeys;
  editingField: string | null;
  editValue: string;
  savingField: string | null;
  /** Customer addresses are picked on a map shown by the parent, not typed here. */
  addressOnMap?: boolean;
  /** People already on file, used for the search. */
  candidates: PartyCardRecord[];
  busy: boolean;
  changing: boolean;
  onChangingChange: (value: boolean) => void;
  onEditValueChange: (value: string) => void;
  onStartEdit: (field: string, currentValue: string) => void;
  onCancelEdit: () => void;
  onSave: (field: string) => void;
  onUseExisting: (id: number) => void;
  onCreateNew: (name: string) => void;
}

/** Returns an error message, or null when the value is fine. */
const validate = (field: string, value: string, keys: PartyCardKeys): string | null => {
  const v = value.trim();
  if (field === keys.name && !v) return 'Add a name.';
  if (!v) return null;
  if (field === keys.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Add a full email, like name@company.com.';
  if ((field === keys.telephone || field === keys.mobile) && v.replace(/\D/g, '').length < 7) {
    return 'That phone number looks too short.';
  }
  return null;
};

export const PartyCard: React.FC<PartyCardProps> = ({
  kind,
  record,
  addressText,
  keys,
  editingField,
  editValue,
  savingField,
  addressOnMap,
  candidates,
  busy,
  changing,
  onChangingChange,
  onEditValueChange,
  onStartEdit,
  onCancelEdit,
  onSave,
  onUseExisting,
  onCreateNew,
}) => {
  const theme = useTheme();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const word = kind === 'customer' ? 'customer' : 'client';

  const q = normName(query);
  const matches = useMemo(() => {
    if (q.length < 2) return [];
    const tokens = q.split(' ');
    return candidates
      .filter((p) => !p.archived && p.id && p.id !== record?.id && tokens.every((t) => normName(p.name).includes(t)))
      .slice(0, 4);
  }, [candidates, q, record?.id]);

  // ── Search / add: shown when nobody is linked, or after choosing "Change" ──
  if (!record || changing) {
    return (
      <S.SearchBox>
        <S.SearchTitle>{record ? `Change ${word}` : `No ${word} yet`}</S.SearchTitle>
        <S.SearchHint>
          Type a name. If they&apos;re already on file, you can pick them. If not, you&apos;ll get the option to add a new {word}.
        </S.SearchHint>
        <S.SearchInput
          fullWidth
          autoFocus={changing}
          placeholder={`Type the ${word}'s name`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={busy}
          startAdornment={<SearchIcon className="search-icon" />}
          inputProps={{ 'aria-label': `Search or add a ${word}` }}
        />

        {q.length >= 2 && (
          <S.Results>
            {matches.length > 0 && <S.Caption>Already on file</S.Caption>}
            {matches.map((p) => (
              <S.Match key={p.id}>
                <S.MatchAvatar aria-hidden>{getInitials(p.name, '?')}</S.MatchAvatar>
                <S.Grow>
                  <S.MatchName>{p.name}</S.MatchName>
                  <S.MatchMeta>
                    {[p.telephone || p.mobile, p.email].filter(Boolean).join(' · ') || 'No contact details yet'}
                  </S.MatchMeta>
                </S.Grow>
                <Button size="small" variant="contained" disabled={busy} onClick={() => p.id && onUseExisting(p.id)}>
                  Use
                </Button>
              </S.Match>
            ))}
            <S.AddNew disabled={busy} onClick={() => onCreateNew(query.trim())}>
              <PersonAddAltIcon />
              <div>
                <S.AddNewTitle>
                  Add “{query.trim()}” as a new {word}
                </S.AddNewTitle>
                <S.AddNewHint>
                  {matches.length ? 'Not the same person? Create a new one.' : 'You can add phone and email next.'}
                </S.AddNewHint>
              </div>
              {busy && <CircularProgress size={16} sx={{ ml: 'auto' }} />}
            </S.AddNew>
          </S.Results>
        )}

        {record && (
          <S.KeepRow>
            <Button
              size="small"
              variant="text"
              onClick={() => {
                setQuery('');
                onChangingChange(false);
              }}
            >
              Keep {record.name || `this ${word}`}
            </Button>
          </S.KeepRow>
        )}
      </S.SearchBox>
    );
  }

  // ── Linked person ──
  const phoneForCall = record.telephone || record.mobile;
  const mapsHref = addressText ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}` : undefined;
  const actionSx = S.actionButtonSx(theme);

  const details: Array<{ field: string; label: string; value?: string; icon: React.ReactNode }> = [
    { field: keys.telephone, label: 'Phone', value: record.telephone, icon: <PhoneOutlinedIcon /> },
    { field: keys.mobile, label: 'Mobile', value: record.mobile, icon: <PhoneAndroidIcon /> },
    { field: keys.email, label: 'Email', value: record.email, icon: <MailOutlineIcon /> },
    { field: keys.address, label: 'Address', value: addressText, icon: <PlaceOutlinedIcon /> },
  ];

  const handleCopy = async (field: string, value?: string) => {
    if (!value) return;
    if (await copyToClipboard(value)) {
      setCopiedField(field);
      window.setTimeout(() => setCopiedField((current) => (current === field ? null : current)), 1600);
    }
  };

  const copyButton = (field: string, label: string, value?: string) => {
    const done = copiedField === field;
    return (
      <Tooltip title={done ? 'Copied' : `Copy ${label.toLowerCase()}`} placement="top" arrow>
        <S.CopyButton
          size="small"
          $done={done}
          aria-label={done ? `${label} copied` : `Copy ${label.toLowerCase()}`}
          onClick={() => handleCopy(field, value)}
        >
          {done ? <CheckRoundedIcon /> : <ContentCopyIcon />}
        </S.CopyButton>
      </Tooltip>
    );
  };

  const save = (field: string) => {
    const message = validate(field, editValue, keys);
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    onSave(field);
  };

  const cancel = () => {
    setError(null);
    onCancelEdit();
  };

  const editor = (field: string, label: string) => {
    if (addressOnMap && field === keys.address) {
      return (
        <S.MapHint>
          <S.MapHintText>Pick the address on the map below.</S.MapHintText>
          <Button size="small" variant="outlined" onClick={cancel}>
            Cancel
          </Button>
        </S.MapHint>
      );
    }
    const saving = savingField === field;
    return (
      <S.Editor>
        <S.EditorLabel htmlFor={`${field}-input`}>{label}</S.EditorLabel>
        <S.EditorInput
          id={`${field}-input`}
          fullWidth
          autoFocus
          size="small"
          value={editValue}
          error={!!error}
          disabled={saving}
          onChange={(e) => {
            setError(null);
            onEditValueChange(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save(field);
            if (e.key === 'Escape') cancel();
          }}
        />
        {error && <S.EditorError role="alert">{error}</S.EditorError>}
        <S.EditorActions>
          <Button size="small" variant="outlined" disabled={saving} onClick={cancel}>
            Cancel
          </Button>
          <Button size="small" variant="contained" disabled={saving} onClick={() => save(field)}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </S.EditorActions>
      </S.Editor>
    );
  };

  const filled = details.filter((d) => d.value);
  const missing = details.filter((d) => !d.value && editingField !== d.field);
  const addingMissing = details.find((d) => !d.value && editingField === d.field);

  return (
    <S.Card>
      <S.Head>
        <S.Avatar aria-hidden>{getInitials(record.name, '?')}</S.Avatar>
        <S.Grow>
          <S.Name>{record.name || `Unnamed ${word}`}</S.Name>
          <S.Linked>Linked to this job</S.Linked>
        </S.Grow>
        {copyButton(keys.name, 'Name', record.name)}
        <IconButton
          size="small"
          aria-label={`More options for ${record.name || word}`}
          aria-haspopup="menu"
          onClick={(e) => setMenuAnchor(e.currentTarget)}
        >
          <MoreHorizIcon />
        </IconButton>
        <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={() => setMenuAnchor(null)}>
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              onChangingChange(true);
            }}
          >
            <SwapHorizIcon fontSize="small" sx={{ mr: 1 }} />
            Change {word}
          </MenuItem>
          <MenuItem
            onClick={() => {
              setMenuAnchor(null);
              setError(null);
              onStartEdit(keys.name, record.name || '');
            }}
          >
            <EditOutlinedIcon fontSize="small" sx={{ mr: 1 }} />
            Edit name
          </MenuItem>
        </Menu>
      </S.Head>

      {editingField === keys.name && editor(keys.name, 'Name')}

      <S.Actions>
        <Button
          href={phoneForCall ? `tel:${phoneForCall.replace(/\s/g, '')}` : undefined}
          disabled={!phoneForCall}
          variant="outlined"
          size="small"
          startIcon={<PhoneOutlinedIcon />}
          sx={actionSx}
        >
          Call
        </Button>
        <Button
          href={record.email ? `mailto:${record.email}` : undefined}
          disabled={!record.email}
          variant="outlined"
          size="small"
          startIcon={<MailOutlineIcon />}
          sx={actionSx}
        >
          Email
        </Button>
        <Button
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          disabled={!mapsHref}
          variant="outlined"
          size="small"
          startIcon={<PlaceOutlinedIcon />}
          sx={actionSx}
        >
          Directions
        </Button>
      </S.Actions>

      {filled.length > 0 && (
        <S.Details>
          {filled.map((d) => (
            <S.DetailItem key={d.field}>
              {editingField === d.field ? (
                editor(d.field, d.label)
              ) : (
                <S.DetailRow>
                  <S.DetailIcon>{d.icon}</S.DetailIcon>
                  <S.Grow>
                    <S.Caption>{d.label}</S.Caption>
                    <Tooltip title={copiedField === d.field ? 'Copied' : 'Click to copy'} placement="top-start" arrow>
                      <S.DetailValue
                        type="button"
                        $copied={copiedField === d.field}
                        onClick={() => handleCopy(d.field, d.value)}
                        aria-label={`Copy ${d.label.toLowerCase()}: ${d.value}`}
                      >
                        {d.value}
                      </S.DetailValue>
                    </Tooltip>
                  </S.Grow>
                  <S.DetailTools>
                    {copyButton(d.field, d.label, d.value)}
                    <IconButton
                      className="pen"
                      size="small"
                      aria-label={`Edit ${d.label.toLowerCase()}`}
                      onClick={() => {
                        setError(null);
                        onStartEdit(d.field, d.value || '');
                      }}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </S.DetailTools>
                </S.DetailRow>
              )}
            </S.DetailItem>
          ))}
        </S.Details>
      )}

      {addingMissing && (
        <S.DetailItem $gap={!filled.length}>{editor(addingMissing.field, addingMissing.label)}</S.DetailItem>
      )}

      {missing.length > 0 && (
        <S.MissingRow>
          {missing.map((d) => (
            <S.AddMissing
              key={d.field}
              onClick={() => {
                setError(null);
                onStartEdit(d.field, '');
              }}
            >
              <AddIcon />
              Add {d.label.toLowerCase()}
            </S.AddMissing>
          ))}
        </S.MissingRow>
      )}

      <S.Footnote>Changes here update this {word} on all their jobs.</S.Footnote>
    </S.Card>
  );
};

export default PartyCard;
