import React, { useMemo, useState } from 'react';
import { Menu, MenuItem } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import BusinessIcon from '@mui/icons-material/Business';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import PersonIcon from '@mui/icons-material/Person';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import type { ClientResponse, CustomerResponse } from '../../../../services/api';
import type { PlaceDetails } from '../../../../components/UI/GoogleMap/GoogleMap.types';
import { copyToClipboard } from '../../../../utils/clipboard';
import { getInitials } from '../../../../utils/getInitials';
import { Label, Row } from '../JobOverview/JobOverview.styles';
import { Field, MainButton, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { AddressPicker } from './AddressPicker';
import { addressOf, closeOnEscape, customerAddress, normName, type PartyKind, type PartyRecord } from './party';
import type { People, PersonChanges } from './usePeople';
import * as S from './JobDetailsSection.styles';
import * as C from './PersonDetails.styles';

export type PersonMode = 'view' | 'edit' | 'find';

interface PersonDetailsProps {
  kind: PartyKind;
  /** null when nobody is linked, or when they didn't load */
  person: CustomerResponse | ClientResponse | null;
  /** The job has someone, whether or not their details loaded */
  linked: boolean;
  /** People already on file */
  candidates: PartyRecord[];
  people: People;
  mode: PersonMode;
  onMode: (mode: PersonMode) => void;
}

type ContactField = 'telephone' | 'mobile' | 'email' | 'address';

const CopyButton: React.FC<{ text: string; what: string }> = ({ text, what }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!(await copyToClipboard(text))) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <S.CopyButton onClick={copy} aria-label={copied ? `${what} copied` : `Copy ${what}`} title={copied ? 'Copied' : 'Copy'}>
      {copied ? <CheckRoundedIcon /> : <ContentCopyRoundedIcon />}
    </S.CopyButton>
  );
};

/** The customer or client on a job: a card with who they are and how to reach them, a form to change that, or a search to choose them. */
export const PersonDetails: React.FC<PersonDetailsProps> = (props) => {
  const { kind, person, linked, mode, onMode } = props;
  const role = kind === 'customer' ? 'Customer' : 'Client';
  /** The box to start in when the form opens */
  const [startIn, setStartIn] = useState<ContactField | 'name'>();
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const { showSuccess } = useSnackbar();

  if (mode === 'find') return <FindPerson {...props} role={role} />;
  if (mode === 'edit' && person?.id) return <EditPerson {...props} role={role} person={person} startIn={startIn} />;

  const edit = (field: ContactField | 'name') => {
    setStartIn(field);
    onMode('edit');
  };
  if (!person) {
    return (
      <C.Card aria-label={role} $empty>
        <C.Head>
          <C.Avatar aria-hidden $empty>
            {kind === 'customer' ? <PersonIcon /> : <BusinessIcon />}
          </C.Avatar>
          <div>
            <C.Name>{linked ? role : `No ${kind} yet`}</C.Name>
            {linked ? (
              <S.Hint $error role="alert">
                Couldn&apos;t load this {kind}. Refresh the page to try again.
              </S.Hint>
            ) : (
              <C.Role>Pick someone you have, or add them</C.Role>
            )}
          </div>
          {!linked &&
            (kind === 'customer' ? (
              <MainButton onClick={() => onMode('find')}>Add customer</MainButton>
            ) : (
              <QuietButton onClick={() => onMode('find')}>Add client</QuietButton>
            ))}
        </C.Head>
      </C.Card>
    );
  }

  const name = person.name || `Unnamed ${kind}`;
  const phone = person.telephone || person.mobile;
  const address = addressOf(person);
  const contacts: { field: ContactField; label: string; value?: string; icon: React.ReactNode }[] = [
    { field: 'telephone', label: 'phone', value: person.telephone, icon: <PhoneOutlinedIcon /> },
    { field: 'mobile', label: 'mobile', value: person.mobile, icon: <PhoneAndroidIcon /> },
    { field: 'email', label: 'email', value: person.email, icon: <MailOutlineRoundedIcon /> },
    { field: 'address', label: 'address', value: address, icon: <PlaceOutlinedIcon /> },
  ];

  // What's known comes first, so the gaps sit together at the end
  const ordered = [...contacts.filter(({ value }) => value), ...contacts.filter(({ value }) => !value)];

  const copyAll = async () => {
    setMenu(null);
    if (await copyToClipboard([name, ...contacts.map(({ value }) => value)].filter(Boolean).join('\n'))) showSuccess('Details copied');
  };

  return (
    <C.Card aria-label={role}>
      <C.Head>
        <C.Avatar aria-hidden>{getInitials(person.name, '?')}</C.Avatar>
        <div>
          <C.Name>{name}</C.Name>
          <C.Role>{role}</C.Role>
        </div>
        {(phone || person.email || address) && (
          <C.Actions>
            {phone && (
              <C.Action $main href={`tel:${phone.replace(/\s/g, '')}`} aria-label={`Call ${name}`}>
                <PhoneOutlinedIcon />
                Call
              </C.Action>
            )}
            {person.email && (
              <C.Action href={`mailto:${person.email}`} aria-label={`Email ${name}`} title="Email">
                <MailOutlineRoundedIcon />
                <span>Email</span>
              </C.Action>
            )}
            {address && (
              <C.Action
                href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Directions to ${name}`}
                title="Directions"
              >
                <NearMeOutlinedIcon />
                <span>Directions</span>
              </C.Action>
            )}
          </C.Actions>
        )}
        <C.More aria-label={`More for ${name}`} aria-haspopup="menu" onClick={(e) => setMenu(e.currentTarget)}>
          <MoreHorizIcon />
        </C.More>
        <Menu anchorEl={menu} open={Boolean(menu)} onClose={() => setMenu(null)}>
          <MenuItem
            onClick={() => {
              setMenu(null);
              edit('name');
            }}
          >
            <EditOutlinedIcon fontSize="small" sx={{ mr: 1 }} />
            Change details
          </MenuItem>
          <MenuItem onClick={copyAll}>
            <ContentCopyRoundedIcon fontSize="small" sx={{ mr: 1 }} />
            Copy all details
          </MenuItem>
          <MenuItem
            onClick={() => {
              setMenu(null);
              onMode('find');
            }}
          >
            <SwapHorizIcon fontSize="small" sx={{ mr: 1 }} />
            Choose another {kind}
          </MenuItem>
        </Menu>
      </C.Head>

      <C.Contacts>
        {ordered.map(({ field, label, value, icon }) =>
          value ? (
            <C.Contact key={field} $long={value.length > 16}>
              <C.ContactValue onClick={() => edit(field)} aria-label={`Change ${label}: ${value}`} title="Change">
                {icon}
                {value}
              </C.ContactValue>
              <CopyButton text={value} what={label} />
            </C.Contact>
          ) : (
            <C.AddContact key={field} onClick={() => edit(field)}>
              <AddRoundedIcon />
              Add {label}
            </C.AddContact>
          )
        )}
      </C.Contacts>
    </C.Card>
  );
};

type InnerProps = PersonDetailsProps & { role: string };

interface EditPersonProps extends InnerProps {
  person: CustomerResponse | ClientResponse;
  startIn?: ContactField | 'name';
}

const EditPerson: React.FC<EditPersonProps> = ({ kind, role, person, people, onMode, startIn }) => {
  const [form, setForm] = useState<PersonChanges>({
    name: person.name ?? '',
    telephone: person.telephone ?? '',
    mobile: person.mobile ?? '',
    email: person.email ?? '',
    address: person.address ?? (kind === 'client' ? '' : undefined),
  });
  const [picking, setPicking] = useState(kind === 'customer' && startIn === 'address');
  const [error, setError] = useState<{ field: string; text: string } | null>(null);

  /** Only what was changed is checked, so an old mistake elsewhere doesn't get in the way */
  const mistake = (): { field: string; text: string } | null => {
    if (!form.name.trim()) return { field: 'name', text: 'Add a name.' };
    if (form.email && form.email !== person.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      return { field: 'email', text: 'Add a full email, like name@company.com.' };
    }
    for (const field of ['telephone', 'mobile'] as const) {
      const value = form[field] ?? '';
      if (value && value !== person[field] && value.replace(/\D/g, '').length < 7) return { field, text: 'That number looks too short.' };
    }
    return null;
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const wrong = mistake();
    setError(wrong);
    if (wrong || people.busy) return;
    // A box that was empty and still is says nothing; one that was emptied clears the old value
    const clean = Object.fromEntries(
      Object.entries(form).map(([key, v]) => {
        const text = typeof v === 'string' ? v.trim() : v;
        return [key, text === '' && !person[key as keyof typeof person] ? undefined : text];
      })
    ) as unknown as PersonChanges;
    if (await people.savePerson(kind, person.id!, clean)) onMode('view');
  };

  const pickAddress = (place: PlaceDetails) => {
    const old = typeof form.address === 'object' ? form.address : undefined;
    setForm({
      ...form,
      address: {
        // The street line alone: the full address also holds the town and postcode, which have boxes of their own
        street: place.streetLine || place.address || '',
        city: place.city || old?.city || '',
        county: place.state || old?.county || '',
        postalCode: place.postalCode || old?.postalCode || '',
        country: place.country || old?.country || '',
      },
    });
    setPicking(false);
  };

  const input = (field: 'name' | 'telephone' | 'mobile' | 'email', label: string, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Label>
      {label}
      <Field
        {...more}
        // The first is for a form opened inside the panel, the second for one the panel opens with
        autoFocus={first === field}
        data-autofocus={first === field || undefined}
        value={form[field] ?? ''}
        // Not disabled: that would drop the cursor out of the box
        readOnly={people.busy}
        aria-invalid={error?.field === field}
        onChange={(e) => {
          setError(null);
          setForm({ ...form, [field]: e.target.value });
        }}
      />
      {error?.field === field && (
        <S.Hint $error role="alert">
          {error.text}
        </S.Hint>
      )}
    </Label>
  );
  // Opened to add a contact rather than from a certain line: the phone is the likeliest
  const first = startIn ?? 'telephone';
  const pickedAddress = typeof form.address === 'object' ? customerAddress(form.address) : '';

  return (
    <S.Person $wide aria-label={role}>
      <S.PersonForm onSubmit={save} noValidate onKeyDown={closeOnEscape(() => onMode('view'))}>
        <S.FormHead>
          <h3>Change {kind}</h3>
          <S.Act type="button" onClick={() => onMode('find')}>
            Choose someone else
          </S.Act>
        </S.FormHead>
        {input('name', 'Name')}
        <S.Pair>
          {input('telephone', 'Phone', { type: 'tel' })}
          {input('mobile', 'Mobile', { type: 'tel' })}
        </S.Pair>
        {input('email', 'Email', { type: 'email' })}
        {kind === 'client' ? (
          <Label>
            Address
            <Field autoFocus={first === 'address'} value={(form.address as string) ?? ''} readOnly={people.busy} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </Label>
        ) : picking ? (
          <AddressPicker startText={pickedAddress} onPick={pickAddress} onCancel={() => setPicking(false)} />
        ) : (
          <Label as="div">
            Address
            <S.PickedAddress type="button" onClick={() => setPicking(true)}>
              {pickedAddress || 'Find the address'}
            </S.PickedAddress>
          </Label>
        )}
        <S.Hint>This changes {person.name || 'them'} on all their jobs.</S.Hint>
        <Row>
          {/* Not disabled while saving, so the focus stays in the form if it fails */}
          <MainButton type="submit" aria-disabled={people.busy}>
            {people.busy ? 'Saving' : 'Save'}
          </MainButton>
          <QuietButton disabled={people.busy} onClick={() => onMode('view')}>
            Cancel
          </QuietButton>
        </Row>
      </S.PersonForm>
    </S.Person>
  );
};

const FindPerson: React.FC<InnerProps> = ({ kind, role, person, candidates, people, onMode }) => {
  const [query, setQuery] = useState('');
  const q = normName(query);
  const matches = useMemo(() => {
    if (q.length < 2) return [];
    const words = q.split(' ');
    return candidates
      .filter((p) => !p.archived && p.id && p.id !== person?.id && words.every((w) => normName(p.name).includes(w)))
      .slice(0, 4);
  }, [candidates, q, person?.id]);
  const done = (worked: boolean) => worked && onMode('view');

  return (
    <S.Person $wide aria-label={role} onKeyDown={closeOnEscape(() => onMode('view'))}>
      <S.FormHead>
        <h3>{person ? `Choose another ${kind}` : `Add a ${kind}`}</h3>
        <S.Act onClick={() => onMode('view')}>{person?.name ? `Keep ${person.name}` : 'Cancel'}</S.Act>
      </S.FormHead>
      <Field
        autoFocus
        data-autofocus
        placeholder={`Type the ${kind}'s name`}
        aria-label={`Search or add a ${kind}`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        readOnly={people.busy}
      />
      {q.length < 2 ? (
        <S.Hint>Pick someone you already have, or add them as new.</S.Hint>
      ) : (
        <div>
          {matches.map((p) => (
            <S.Found key={p.id}>
              <div>
                <strong>{p.name}</strong>
                <S.Hint>{[p.telephone || p.mobile, p.email].filter(Boolean).join(', ') || 'No contact details yet'}</S.Hint>
              </div>
              <MainButton disabled={people.busy} onClick={async () => done(await people.linkExisting(kind, p))} aria-label={`Use ${p.name}`}>
                Use
              </MainButton>
            </S.Found>
          ))}
          <S.Found>
            <div>
              <strong>{query.trim()}</strong>
              <S.Hint>{matches.length ? 'Someone new' : 'Not on file yet'}</S.Hint>
            </div>
            <S.Act disabled={people.busy} onClick={async () => done(await people.createAndLink(kind, query.trim()))}>
              {people.busy ? 'Adding' : `Add new ${kind}`}
            </S.Act>
          </S.Found>
        </div>
      )}
    </S.Person>
  );
};
