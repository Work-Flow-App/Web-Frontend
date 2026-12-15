import React, { useMemo, useState } from 'react';
import { Box, Button, ButtonBase, IconButton, Menu, MenuItem, OutlinedInput, CircularProgress, Tooltip } from '@mui/material';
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

export type PartyKind = 'customer' | 'client';

export interface PartyCardRecord {
  id?: number;
  name?: string;
  telephone?: string;
  mobile?: string;
  email?: string;
  archived?: boolean;
}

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

const initials = (name?: string) =>
  (name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || '?';

const norm = (v?: string) => (v || '').toLowerCase().replace(/\s+/g, ' ').trim();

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

// Colours for the card. They follow light/dark mode so the card is readable in both.
const makeTokens = (dark: boolean) => ({
  INK: dark ? '#F4F4F5' : '#171717',
  MUTED: dark ? '#A1A1AA' : '#737373',
  LINE: dark ? '#3F3F46' : '#E7E7E7',
  LINE_SOFT: dark ? '#2A2D33' : '#F4F4F5',
  SURFACE: dark ? '#1F2227' : '#fff',
  SUNK: dark ? '#181A1F' : '#FAFAFA',
  DASH: dark ? '#52525B' : '#D4D4D8',
  FAINT: dark ? '#8A8A93' : '#A3A3A3',
  TEXT2: dark ? '#D4D4D8' : '#525252',
  GREEN: dark ? '#A3E635' : '#4D9409',
});

const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(el);
      return ok;
    } catch {
      return false;
    }
  }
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
  const isDark = useTheme().palette.mode === 'dark';
  const { INK, MUTED, LINE, LINE_SOFT, SURFACE, SUNK, DASH, FAINT, TEXT2, GREEN } = makeTokens(isDark);
  const captionSx = { fontSize: 12, fontWeight: 600, color: MUTED, lineHeight: 1.3 } as const;
  
  // Crisp, quiet quick-action buttons (the global outlined style is much heavier than this card needs).
  const actionBtnSx = {
    flex: '1 1 auto',
    whiteSpace: 'nowrap',
    minHeight: 0,
    height: 36,
    px: 1.5,
    borderRadius: '10px',
    border: `1px solid ${LINE}`,
    bgcolor: SURFACE,
    color: INK,
    fontSize: 13,
    fontWeight: 700,
    boxShadow: 'none',
    '& .MuiButton-startIcon': { mr: 0.75, '& svg': { fontSize: 16 } },
    '&:hover': { bgcolor: LINE_SOFT, borderColor: DASH, boxShadow: 'none', transform: 'none' },
    '&::after, &::before': { display: 'none' },
    '&.Mui-disabled': { opacity: 0.45, bgcolor: SURFACE, color: INK, border: `1px solid ${LINE}` },
  } as const;

  const theme = useTheme();
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const word = kind === 'customer' ? 'customer' : 'client';
  const lime = theme.palette.buttonColors.primary;
  const limeText = theme.palette.success.dark;

  const q = norm(query);
  const matches = useMemo(() => {
    if (q.length < 2) return [];
    const tokens = q.split(' ');
    return candidates
      .filter((p) => !p.archived && p.id && p.id !== record?.id && tokens.every((t) => norm(p.name).includes(t)))
      .slice(0, 4);
  }, [candidates, q, record?.id]);

  // ── Search / add: shown when nobody is linked, or after choosing "Change" ──
  if (!record || changing) {
    return (
      <Box
        sx={{
          border: `1.5px dashed ${DASH}`,
          borderRadius: '14px',
          p: 2,
          bgcolor: SUNK,
        }}
      >
        <Box sx={{ fontWeight: 800, fontSize: 15 }}>{record ? `Change ${word}` : `No ${word} yet`}</Box>
        <Box sx={{ color: 'text.secondary', fontSize: 13, mb: 1.5 }}>
          Type a name. If they&apos;re already on file, you can pick them. If not, you&apos;ll get the option to add a new {word}.
        </Box>
        <OutlinedInput
          fullWidth
          autoFocus={changing}
          placeholder={`Type the ${word}'s name`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={busy}
          startAdornment={<SearchIcon sx={{ mr: 1, fontSize: 20, color: 'text.secondary' }} />}
          inputProps={{ 'aria-label': `Search or add a ${word}` }}
          sx={{ bgcolor: 'background.paper', fontWeight: 600, '& input': { py: 1.25 } }}
        />

        {q.length >= 2 && (
          <Box sx={{ mt: 1.25, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 0.75 }}>
            {matches.length > 0 && (
              <Box sx={{ ...captionSx, color: 'text.secondary' }}>Already on file</Box>
            )}
            {matches.map((p) => (
              <Box
                key={p.id}
                sx={{
                  display: 'flex',
                  gap: 1.25,
                  alignItems: 'center',
                  p: 1.25,
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: 'warning.light',
                  bgcolor: 'rgba(245,158,11,0.08)',
                }}
              >
                <Box
                  aria-hidden
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    bgcolor: 'warning.dark',
                    color: '#fff',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: 12,
                    flex: 'none',
                  }}
                >
                  {initials(p.name)}
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Box sx={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </Box>
                  <Box sx={{ fontSize: 12, color: 'text.secondary', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {[p.telephone || p.mobile, p.email].filter(Boolean).join(' · ') || 'No contact details yet'}
                  </Box>
                </Box>
                <Button size="small" variant="contained" disabled={busy} onClick={() => p.id && onUseExisting(p.id)}>
                  Use
                </Button>
              </Box>
            ))}
            <ButtonBase
              disabled={busy}
              onClick={() => onCreateNew(query.trim())}
              sx={{
                width: '100%',
                minWidth: 0,
                display: 'flex',
                justifyContent: 'flex-start',
                textAlign: 'left',
                gap: 1.25,
                alignItems: 'center',
                p: 1.25,
                borderRadius: '12px',
                border: '1px dashed',
                borderColor: lime,
                bgcolor: `${lime}1F`,
                '&:hover': { bgcolor: `${lime}33` },
              }}
            >
              <PersonAddAltIcon sx={{ color: limeText }} />
              <Box>
                <Box sx={{ fontWeight: 700, fontSize: 14 }}>
                  Add “{query.trim()}” as a new {word}
                </Box>
                <Box sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {matches.length ? 'Not the same person? Create a new one.' : 'You can add phone and email next.'}
                </Box>
              </Box>
              {busy && <CircularProgress size={16} sx={{ ml: 'auto' }} />}
            </ButtonBase>
          </Box>
        )}

        {record && (
          <Box sx={{ mt: 1.5 }}>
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
          </Box>
        )}
      </Box>
    );
  }

  // ── Linked person ──
  const phoneForCall = record.telephone || record.mobile;
  const mapsHref = addressText ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}` : undefined;

  const details: Array<{ field: string; label: string; value?: string; icon: React.ReactNode }> = [
    {
      field: keys.telephone,
      label: 'Phone',
      value: record.telephone,
      icon: <PhoneOutlinedIcon />,
    },
    {
      field: keys.mobile,
      label: 'Mobile',
      value: record.mobile,
      icon: <PhoneAndroidIcon />,
    },
    {
      field: keys.email,
      label: 'Email',
      value: record.email,
      icon: <MailOutlineIcon />,
    },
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
        <IconButton
          size="small"
          aria-label={done ? `${label} copied` : `Copy ${label.toLowerCase()}`}
          onClick={() => handleCopy(field, value)}
          sx={{ color: done ? GREEN : FAINT, '&:hover': { color: INK, bgcolor: LINE_SOFT } }}
        >
          {done ? <CheckRoundedIcon sx={{ fontSize: 17 }} /> : <ContentCopyIcon sx={{ fontSize: 16 }} />}
        </IconButton>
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
        <Box sx={{ py: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ fontSize: 13, color: 'text.secondary', flex: 1 }}>Pick the address on the map below.</Box>
          <Button size="small" variant="outlined" onClick={cancel}>
            Cancel
          </Button>
        </Box>
      );
    }
    const saving = savingField === field;
    return (
      <Box sx={{ py: 1 }}>
        <Box component="label" htmlFor={`${field}-input`} sx={{ ...captionSx, display: 'block', mb: 0.5 }}>
          {label}
        </Box>
        <OutlinedInput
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
          sx={{ fontWeight: 600, '& input': { py: 1.25 } }}
        />
        {error && (
          <Box role="alert" sx={{ mt: 0.5, fontSize: 12.5, fontWeight: 600, color: 'error.main' }}>
            {error}
          </Box>
        )}
        <Box sx={{ display: 'flex', gap: 0.75, justifyContent: 'flex-end', mt: 1 }}>
          <Button size="small" variant="outlined" disabled={saving} onClick={cancel}>
            Cancel
          </Button>
          <Button size="small" variant="contained" disabled={saving} onClick={() => save(field)}>
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </Box>
      </Box>
    );
  };

  const filled = details.filter((d) => d.value);
  const missing = details.filter((d) => !d.value && editingField !== d.field);
  const addingMissing = details.find((d) => !d.value && editingField === d.field);

  return (
    <Box sx={{ border: `1px solid ${LINE}`, borderRadius: '14px', p: 1.75, bgcolor: SURFACE }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          aria-hidden
          sx={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            display: 'grid',
            placeItems: 'center',
            fontWeight: 800,
            fontSize: 14,
            flex: 'none',
          }}
        >
          {initials(record.name)}
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Box sx={{ fontWeight: 800, fontSize: 15, color: INK, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {record.name || `Unnamed ${word}`}
          </Box>
          <Box sx={{ fontSize: 12, fontWeight: 700, color: GREEN }}>Linked to this job</Box>
        </Box>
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
      </Box>

      {editingField === keys.name && editor(keys.name, 'Name')}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.5 }}>
        <Button
          component="a"
          href={phoneForCall ? `tel:${phoneForCall.replace(/\s/g, '')}` : undefined}
          disabled={!phoneForCall}
          variant="outlined"
          size="small"
          startIcon={<PhoneOutlinedIcon />}
          sx={actionBtnSx}
        >
          Call
        </Button>
        <Button
          component="a"
          href={record.email ? `mailto:${record.email}` : undefined}
          disabled={!record.email}
          variant="outlined"
          size="small"
          startIcon={<MailOutlineIcon />}
          sx={actionBtnSx}
        >
          Email
        </Button>
        <Button
          component="a"
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          disabled={!mapsHref}
          variant="outlined"
          size="small"
          startIcon={<PlaceOutlinedIcon />}
          sx={actionBtnSx}
        >
          Directions
        </Button>
      </Box>

      {filled.length > 0 && (
        <Box sx={{ mt: 1.25 }}>
          {filled.map((d) => (
            <Box key={d.field} sx={{ borderTop: `1px solid ${LINE_SOFT}` }}>
              {editingField === d.field ? (
                editor(d.field, d.label)
              ) : (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '22px 1fr auto',
                    gap: 1.25,
                    alignItems: 'start',
                    py: 1,
                    '& .pen': { opacity: 0, transition: 'opacity .15s' },
                    '&:hover .pen, &:focus-within .pen': { opacity: 1 },
                    '@media (hover: none)': { '& .pen': { opacity: 1 } },
                  }}
                >
                  <Box sx={{ color: FAINT, pt: '2px', '& svg': { fontSize: 17 } }}>{d.icon}</Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Box sx={captionSx}>{d.label}</Box>
                    <Tooltip title={copiedField === d.field ? 'Copied' : 'Click to copy'} placement="top-start" arrow>
                      <Box
                        component="button"
                        type="button"
                        onClick={() => handleCopy(d.field, d.value)}
                        aria-label={`Copy ${d.label.toLowerCase()}: ${d.value}`}
                        sx={{
                          display: 'block',
                          width: '100%',
                          m: 0,
                          p: 0,
                          border: 0,
                          bgcolor: 'transparent',
                          font: 'inherit',
                          textAlign: 'left',
                          cursor: 'copy',
                          fontWeight: 600,
                          fontSize: 14,
                          lineHeight: 1.45,
                          color: copiedField === d.field ? GREEN : INK,
                          wordBreak: 'break-word',
                          transition: 'color .15s',
                          '&:hover': { textDecoration: 'underline', textDecorationStyle: 'dotted', textUnderlineOffset: '3px' },
                        }}
                      >
                        {d.value}
                      </Box>
                    </Tooltip>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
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
                  </Box>
                </Box>
              )}
            </Box>
          ))}
        </Box>
      )}

      {addingMissing && <Box sx={{ borderTop: `1px solid ${LINE_SOFT}`, mt: filled.length ? 0 : 1 }}>{editor(addingMissing.field, addingMissing.label)}</Box>}

      {missing.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25 }}>
          {missing.map((d) => (
            <ButtonBase
              key={d.field}
              onClick={() => {
                setError(null);
                onStartEdit(d.field, '');
              }}
              sx={{
                border: `1px dashed ${DASH}`,
                bgcolor: SURFACE,
                borderRadius: 999,
                px: 1.5,
                py: 0.5,
                fontWeight: 700,
                fontSize: 12.5,
                color: TEXT2,
                gap: 0.5,
                '&:hover': { borderColor: limeText, color: limeText, bgcolor: `${lime}1A` },
              }}
            >
              <AddIcon sx={{ fontSize: 15 }} />
              Add {d.label.toLowerCase()}
            </ButtonBase>
          ))}
        </Box>
      )}

      <Box sx={{ mt: 1.5, fontSize: 12, color: MUTED }}>
        Changes here update this {word} on all their jobs.
      </Box>
    </Box>
  );
};

export default PartyCard;
