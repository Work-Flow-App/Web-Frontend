import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import dayjs from 'dayjs';
import { FormProvider, useForm } from 'react-hook-form';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMediaQuery } from '@mui/material';
import AddAPhotoOutlinedIcon from '@mui/icons-material/AddAPhotoOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { assetService } from '../../../../services/api';
import type { AssetResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { formatAddress } from '../../../../utils/googleGeocoding';
import LocationMapField from '../../../jobs/components/JobFormFields/LocationMapField';
import { PICTURE_NAME, freeName, ownNotes, pictureOf, storageKeyOf, worthAfter } from './holdings';
import { placeAddress, placeValues, type PlaceValues } from './placeAddress';
import { Sheet } from '../../../../components/UI/Sheet/Sheet';
import { ToolDrawing } from './ToolPicture';
import { SHAPES, SHAPE_NAMES, iconFile, iconIn, shapeOf, type ToolShape } from './toolShapes';
import * as S from './Equipment.styles';

const START_PERCENT = '20';
const PERCENTS = ['0', '10', '20', '30'];

interface Values extends PlaceValues {
  name: string;
  paid: string;
  bought: string;
  groupId: number | null;
  percent: string;
  least: string;
  tag: string;
  serial: string;
  notes: string;
}

const text = (value?: number) => (value === undefined || value === null ? '' : String(value));
const toNumber = (value: string) => Number(value.replace(/[,\s]/g, ''));
const isNumber = (value: string) => value.trim() !== '' && Number.isFinite(toNumber(value));

const valuesOf = (asset: AssetResponse | undefined, last: AssetResponse | undefined): Values => ({
  name: asset?.name ?? '',
  paid: text(asset?.purchasePrice),
  bought: asset?.purchaseDate ?? dayjs().format('YYYY-MM-DD'),
  groupId: asset?.groupId ?? null,
  percent: asset ? text(asset.depreciationRate ?? 0) : START_PERCENT,
  least: text(asset?.salvageValue ?? 0),
  tag: asset?.assetTag ?? '',
  serial: asset?.serialNumber ?? '',
  notes: ownNotes(asset?.description),
  // New tools usually live where the last one does
  ...placeValues((asset ?? last)?.warehouseAddress),
});

interface EquipmentFormProps {
  /** The tool to change. Without it, a new one is added. */
  asset?: AssetResponse;
  /** The group on screen, offered first */
  groupId?: number | null;
  onClose: () => void;
}

/** Add a tool, or change one. */
export const EquipmentForm: React.FC<EquipmentFormProps> = ({ asset, groupId = null, onClose }) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const { currencySymbol, formatCurrency } = useCurrency();
  const { data: groups = [] } = useQuery(queries.assetGroups());
  const { data: others = [] } = useQuery(queries.activeAssets());
  const last = useMemo(() => others.reduce<AssetResponse | undefined>((newest, other) => (other.warehouseAddress && (other.id ?? 0) > (newest?.id ?? 0) ? other : newest), undefined), [others]);
  const start = useMemo(() => ({ ...valuesOf(asset, last), ...(!asset && { groupId }) }), [asset, last, groupId]);
  const form = useForm<Values>({ defaultValues: start, mode: 'onTouched' });
  const { register, watch, setValue, handleSubmit, formState, reset, getValues } = form;
  const values = watch();

  const [open, setOpen] = useState<'worth' | 'place' | 'more' | null>(null);
  const [photo, setPhoto] = useState<{ file: File; url: string } | null>(null);
  const [icon, setIcon] = useState<ToolShape | null>(null);
  const [pickingIcon, setPickingIcon] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const running = useRef(false);
  const addAnother = useRef(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  // Only phones and tablets can open the camera from here
  const touch = useMediaQuery('(pointer: coarse)');

  // A photo waiting to be saved is held in memory until it's replaced or the window closes
  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo.url);
  }, [photo]);

  const taken = useMemo(() => others.filter((other) => other.id !== asset?.id).map((other) => other.name ?? ''), [others, asset]);
  const suggested = freeName(values.name, taken);
  const twice = values.name.trim() !== '' && suggested.toLowerCase() !== values.name.trim().toLowerCase();

  const paid = isNumber(values.paid) ? toNumber(values.paid) : 0;
  const percent = isNumber(values.percent) ? Math.min(100, Math.max(0, toNumber(values.percent))) : 0;
  const least = isNumber(values.least) ? toNumber(values.least) : 0;
  const money = (years: number) => formatCurrency(Math.round(worthAfter(paid, percent, least, years))).replace(/[.,]00$/, '');
  const address = formatAddress({ street: values.placeStreet, city: values.placeCity, postalCode: values.placePostalCode });
  const current = pictureOf(asset?.attachments);
  // What was just chosen comes first, then what the tool had
  const shownIcon = icon ?? (photo ? undefined : iconIn(current?.fileName));
  const picture = shownIcon ? undefined : (photo?.url ?? current?.fileUrl);
  const touched = formState.isDirty || photo !== null || icon !== null;

  const choosePhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showError('Choose a photo.');
      return;
    }
    setPhoto({ file, url: URL.createObjectURL(file) });
    setIcon(null);
  };

  const savePhoto = async (assetId: number) => {
    if (icon) await assetService.uploadAttachments(assetId, [await iconFile(icon)]);
    else if (photo) {
      const ending = photo.file.name.includes('.') ? photo.file.name.slice(photo.file.name.lastIndexOf('.')) : '';
      await assetService.uploadAttachments(assetId, [new File([photo.file], `${PICTURE_NAME}${ending}`, { type: photo.file.type })]);
    } else return;
    // Only a picture chosen here is replaced: other photos may be receipts or papers
    if (current?.fileUrl && current.fileName?.startsWith(PICTURE_NAME)) await assetService.removeAttachment(assetId, storageKeyOf(current.fileUrl)).catch(() => undefined);
  };

  const save = handleSubmit(async (v) => {
    if (running.current) return;
    if (twice) {
      showError('Each tool needs its own name.');
      form.setFocus('name');
      return;
    }
    running.current = true;
    setSaving(true);
    try {
      const placeChanged = Object.keys(formState.dirtyFields).some((field) => field.startsWith('place'));
      const data = {
        name: v.name.trim(),
        purchasePrice: toNumber(v.paid),
        purchaseDate: v.bought,
        depreciationRate: toNumber(v.percent),
        salvageValue: v.least.trim() ? toNumber(v.least) : 0,
        // The backend takes a tool out of its group when this is left out
        groupId: v.groupId ?? undefined,
        assetTag: v.tag.trim() || undefined,
        serialNumber: asset ? v.serial.trim() : v.serial.trim() || undefined,
        description: asset ? v.notes.trim() : v.notes.trim() || undefined,
        warehouseAddress: !asset || placeChanged ? placeAddress(v) : undefined,
      };
      const saved = asset ? (await assetService.updateAsset(asset.id!, data)).data : (await assetService.createAsset(data)).data;
      let photoSaved = true;
      try {
        await savePhoto(saved.id!);
      } catch (error) {
        photoSaved = false;
        showError(extractErrorMessage(error, `${data.name} is saved, but its picture didn't.`));
      }
      if (photoSaved) showSuccess(asset ? `${data.name} saved` : `${data.name} added`);
      await queryClient.invalidateQueries({ queryKey: ['company', 'assets'] });
      if (addAnother.current) {
        // The next tool is often from the same shop, day and place
        reset({ ...valuesOf(undefined, undefined), ...getValues(), name: '', paid: '', tag: '', serial: '', notes: '' });
        setPhoto(null);
        setIcon(null);
        setOpen(null);
        form.setFocus('name');
      } else {
        onClose();
      }
    } catch (error) {
      showError(extractErrorMessage(error, "That didn't save. Try again."));
    } finally {
      running.current = false;
      setSaving(false);
    }
  });
  const submit = (another: boolean) => {
    addAnother.current = another;
    void save();
  };

  const toggle = (name: NonNullable<typeof open>) => setOpen(open === name ? null : name);
  const wrong = (name: keyof Values) => formState.errors[name]?.message;
  const field = (name: 'name' | 'paid' | 'bought' | 'percent' | 'least' | 'tag' | 'serial' | 'notes', check?: (value: string) => true | string) => {
    const { ref, ...rest } = register(name, check && { validate: (value) => check(String(value ?? '')) });
    return { ...rest, inputRef: ref, error: Boolean(wrong(name)) };
  };
  const group = groups.find((g) => g.id === values.groupId);

  return (
    <>
      <Sheet open labelledBy={titleId} width={980} onClose={() => (saving ? undefined : touched ? setLeaving(true) : onClose())}>
        <S.FormPaper
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            submit(false);
          }}
        >
          <S.Preview>
            <div className="show">
              {picture ? <img className="photo" src={picture} alt="" /> : <ToolDrawing name={values.name} icon={shownIcon} tone="dark" size={168} />}
              <div>
                <b>{values.name.trim() || 'Your new tool'}</b>
                {group && <small>{group.name}</small>}
              </div>
            </div>
            <div className="buttons">
              {touch && (
                <S.Action type="button" $look="glass" onClick={() => cameraRef.current?.click()}>
                  <AddAPhotoOutlinedIcon fontSize="small" />
                  Take a photo
                </S.Action>
              )}
              <S.Action type="button" $look="glass" onClick={() => filesRef.current?.click()}>
                <ImageOutlinedIcon fontSize="small" />
                {touch ? 'My photos' : picture ? 'Change the photo' : 'Add a photo'}
              </S.Action>
              <S.Action type="button" $look="glass" aria-haspopup="dialog" onClick={() => setPickingIcon(true)}>
                <CategoryOutlinedIcon fontSize="small" />
                Pick an icon
              </S.Action>
            </div>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={choosePhoto} aria-label="Take a photo" />
            <input ref={filesRef} type="file" accept="image/*" hidden onChange={choosePhoto} aria-label="Choose a photo" />
          </S.Preview>

          <S.Fields>
            <header>
              <h2 id={titleId}>{asset ? `Change ${asset.name}` : 'Add equipment'}</h2>
              <S.TextButton type="button" onClick={() => (touched ? setLeaving(true) : onClose())}>
                Close
              </S.TextButton>
            </header>

            <S.Field>
              <span>What is it?</span>
              <S.TextBox
                autoFocus={!asset}
                placeholder="Hammer drill"
                {...field('name', (v) => (v.trim().length < 2 ? 'Give it a name.' : v.trim().length > 150 ? 'That name is too long.' : true))}
              />
              {wrong('name') && <em role="alert">{wrong('name')}</em>}
            </S.Field>
            {twice && (
              <S.Help type="button" sx={{ mt: -1, mb: 2 }} onClick={() => setValue('name', suggested, { shouldDirty: true })}>
                You already have one with this name. Use “{suggested}”
              </S.Help>
            )}

            <S.Two>
              <S.Field>
                <span>You paid</span>
                <S.TextBox
                  startAdornment={<span className="before">{currencySymbol}</span>}
                  inputProps={{ inputMode: 'decimal' }}
                  {...field('paid', (v) => (isNumber(v) && toNumber(v) >= 0.01 ? true : 'Type the price. A guess is fine.'))}
                />
                {wrong('paid') && <em role="alert">{wrong('paid')}</em>}
              </S.Field>
              <S.Field>
                <span>Bought on</span>
                <S.TextBox
                  type="date"
                  inputProps={{ max: dayjs().format('YYYY-MM-DD') }}
                  {...field('bought', (v) => (!v ? 'Choose a day.' : dayjs(v).isAfter(dayjs(), 'day') ? 'Choose today or earlier.' : true))}
                />
                {wrong('bought') && <em role="alert">{wrong('bought')}</em>}
              </S.Field>
            </S.Two>

            {groups.length > 0 && (
              <S.Field as="div" role="group" aria-label="Group">
                <span>Group</span>
                <S.Groups sx={{ mb: 0 }}>
                  {groups.map((g) => (
                    <S.Group key={g.id} type="button" $on={values.groupId === g.id} aria-pressed={values.groupId === g.id} onClick={() => setValue('groupId', g.id!, { shouldDirty: true })}>
                      {g.name}
                    </S.Group>
                  ))}
                  <S.Group type="button" $on={values.groupId === null} aria-pressed={values.groupId === null} onClick={() => setValue('groupId', null, { shouldDirty: true })}>
                    None
                  </S.Group>
                </S.Groups>
              </S.Field>
            )}

            <S.Lines>
              <S.Line>
                <span>{percent > 0 ? `Loses about ${percent}% of its value each year` : 'Keeps its value'}</span>
                <S.TextButton type="button" aria-expanded={open === 'worth'} onClick={() => toggle('worth')}>
                  {open === 'worth' ? 'Done' : 'Change'}
                </S.TextButton>
              </S.Line>
              {(open === 'worth' || wrong('percent') || wrong('least')) && (
                <div className="open">
                  <S.Groups sx={{ mb: 1.5 }}>
                    {PERCENTS.map((p) => {
                      const on = isNumber(values.percent) && toNumber(values.percent) === Number(p);
                      return (
                        <S.Group key={p} type="button" $on={on} aria-pressed={on} onClick={() => setValue('percent', p, { shouldDirty: true, shouldValidate: true })}>
                          {p === '0' ? 'It keeps its value' : `${p}%`}
                        </S.Group>
                      );
                    })}
                  </S.Groups>
                  <S.Two>
                    <S.Field>
                      <span>Or type your own %</span>
                      <S.TextBox inputProps={{ inputMode: 'decimal' }} {...field('percent', (v) => (isNumber(v) && toNumber(v) >= 0 && toNumber(v) <= 100 ? true : 'Type a number from 0 to 100.'))} />
                      {wrong('percent') && <em role="alert">{wrong('percent')}</em>}
                    </S.Field>
                    <S.Field>
                      <span>Never less than</span>
                      <S.TextBox
                        startAdornment={<span className="before">{currencySymbol}</span>}
                        inputProps={{ inputMode: 'decimal' }}
                        {...field('least', (v) =>
                          !v.trim() ? true : !isNumber(v) || toNumber(v) < 0 ? 'Type an amount.' : toNumber(v) > toNumber(getValues('paid') || '0') ? 'This is more than you paid.' : true
                        )}
                      />
                      {wrong('least') && <em role="alert">{wrong('least')}</em>}
                    </S.Field>
                  </S.Two>
                  {paid > 0 && (
                    <p>{percent > 0 ? `Worth about ${money(1)} one year after you bought it, and ${money(3)} after three.` : `It stays worth ${money(0)}.`}</p>
                  )}
                </div>
              )}

              <S.Line>
                <span>{address ? `Kept at ${address}` : 'Where is it kept?'}</span>
                <S.TextButton type="button" aria-expanded={open === 'place'} onClick={() => toggle('place')}>
                  {open === 'place' ? 'Done' : 'Map'}
                </S.TextButton>
              </S.Line>
              {open === 'place' && (
                <div className="open">
                  <FormProvider {...form}>
                    <LocationMapField namePrefix="place" />
                  </FormProvider>
                </div>
              )}

              <S.Line>
                <span>{[values.tag, values.serial].filter(Boolean).join(', ') || 'Serial number and notes'}</span>
                <S.TextButton type="button" aria-expanded={open === 'more'} onClick={() => toggle('more')}>
                  {open === 'more' ? 'Done' : values.tag || values.serial || values.notes ? 'Change' : 'Add'}
                </S.TextButton>
              </S.Line>
              {open === 'more' && (
                <div className="open">
                  <S.Two>
                    <S.Field>
                      <span>Number on it</span>
                      <S.TextBox inputProps={{ maxLength: 50 }} {...field('tag')} />
                    </S.Field>
                    <S.Field>
                      <span>Serial number</span>
                      <S.TextBox inputProps={{ maxLength: 100 }} {...field('serial')} />
                    </S.Field>
                  </S.Two>
                  <S.Field>
                    <span>Notes</span>
                    <S.TextBox multiline minRows={2} inputProps={{ maxLength: 500 }} {...field('notes')} />
                  </S.Field>
                </div>
              )}
            </S.Lines>

            <S.Save>
              <S.Action type="submit" $look="lime" disabled={saving}>
                {saving ? 'Saving…' : asset ? 'Save' : 'Add it'}
              </S.Action>
              {!asset && (
                <S.Action type="button" disabled={saving} onClick={() => submit(true)}>
                  Save and add another
                </S.Action>
              )}
            </S.Save>
          </S.Fields>
        </S.FormPaper>
      </Sheet>

      <Sheet open={pickingIcon} labelledBy={`${titleId}-icon`} width={560} onClose={() => setPickingIcon(false)}>
        <S.Inside>
          <S.SheetHead>
            <h2 id={`${titleId}-icon`}>Pick an icon</h2>
            <S.TextButton onClick={() => setPickingIcon(false)}>Close</S.TextButton>
          </S.SheetHead>
          <S.Icons>
            {SHAPES.map((shape) => {
              const on = !picture && (shownIcon ?? shapeOf(values.name)) === shape;
              return (
                <S.Tool
                  key={shape}
                  aria-pressed={on}
                  onClick={() => {
                    setIcon(shape);
                    setPhoto(null);
                    setPickingIcon(false);
                  }}
                >
                  <S.Tile $tone={on ? 'dark' : 'light'} $size={84}>
                    <ToolDrawing icon={shape} tone={on ? 'dark' : 'light'} size={56} />
                  </S.Tile>
                  <b>{SHAPE_NAMES[shape]}</b>
                </S.Tool>
              );
            })}
          </S.Icons>
        </S.Inside>
      </Sheet>

      <AskDialog
        open={leaving}
        title="Close without saving?"
        text="What you typed will be lost."
        choices={[
          { label: 'Keep editing', look: 'main', onPick: () => setLeaving(false) },
          { label: 'Close without saving', look: 'danger', onPick: onClose },
        ]}
        onClose={() => setLeaving(false)}
      />
    </>
  );
};
