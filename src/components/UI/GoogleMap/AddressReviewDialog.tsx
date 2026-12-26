import React, { useEffect, useRef, useState } from 'react';
import type { PlaceDetails, AddressReviewDialogProps } from './GoogleMap.types';
import { formatAddress } from '../../../utils/googleGeocoding';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import * as S from './AddressReviewDialog.styles';

interface AddressFormValues {
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

const EMPTY_VALUES: AddressFormValues = { street: '', city: '', state: '', postalCode: '', country: '' };

const toFormValues = (place: PlaceDetails | null): AddressFormValues => ({
  street: place?.streetLine || place?.address || '',
  city: place?.city || '',
  state: place?.state || '',
  postalCode: place?.postalCode || '',
  country: place?.country || '',
});

/**
 * Confirmation step shown before any address pick (search suggestion, manual/pasted
 * text, or a map click) is reported back to the caller — see GoogleMap's
 * `confirmBeforeSelect` prop, which is what opens this. Purely controlled: it never
 * calls anything itself, it just hands the edited structured address back on confirm.
 *
 * It can't render through the app's GlobalModal, since that is a single global slot and this
 * often opens on top of one, such as when picking a location while adding a job.
 */
const AddressReviewDialog: React.FC<AddressReviewDialogProps> = ({ open, initialValue, onConfirm, onCancel }) => {
  const [values, setValues] = useState<AddressFormValues>(EMPTY_VALUES);
  const confirmRef = useRef<HTMLButtonElement>(null);

  // Reseed the editable fields every time the dialog opens with a new pick — this is a
  // review step for whatever was just selected, not a persistent form.
  useEffect(() => {
    if (open) setValues(toFormValues(initialValue));
  }, [open, initialValue]);

  const handleChange = (field: keyof AddressFormValues) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const canConfirm = values.street.trim().length > 0;

  const handleConfirm = (event: React.FormEvent) => {
    event.preventDefault();
    // React also passes this on to a form this was opened from, which must not be sent with it
    event.stopPropagation();
    if (!canConfirm) return;
    const composedAddress = formatAddress(values);
    const fallbackLocation = initialValue ?? { location: { lat: 0, lng: 0 }, isManualAddressOnly: true };
    onConfirm({
      ...fallbackLocation,
      address: composedAddress || values.street,
      streetLine: values.street,
      city: values.city,
      state: values.state,
      postalCode: values.postalCode,
      country: values.country,
    });
  };

  const field = (name: keyof AddressFormValues, label: string) => (
    <S.FieldLabel>
      {label}
      <S.FieldInput value={values[name]} onChange={handleChange(name)} />
    </S.FieldLabel>
  );
  const { street, ...rest } = values;

  return (
    <S.StyledDialog
      open={open}
      onClose={onCancel}
      fullWidth
      maxWidth="xs"
      aria-labelledby="address-review-title"
      // On the button rather than a box: Enter confirms, and no keyboard covers it on a phone
      slotProps={{ transition: { onEntered: () => confirmRef.current?.focus() } }}
    >
      <S.Form
        onSubmit={handleConfirm}
        // Enter saves this window; whatever it was opened from may use the key for something else
        onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && e.stopPropagation()}
      >
        <S.Summary>
          <PlaceOutlinedIcon />
          <div>
            <p>Is this the right address?</p>
            <h2 id="address-review-title">{street.trim() || 'No street yet'}</h2>
            <p>{formatAddress(rest)}</p>
          </div>
        </S.Summary>
        <S.Fields>
          {initialValue?.isManualAddressOnly && (
            <S.Note>Google doesn&apos;t know this address, so it won&apos;t show on the map. You can still use it.</S.Note>
          )}
          {field('street', 'Street')}
          <S.Pair>
            {field('city', 'Town or city')}
            {field('postalCode', 'Postcode')}
          </S.Pair>
          <S.Pair>
            {field('state', 'County or state')}
            {field('country', 'Country')}
          </S.Pair>
        </S.Fields>
        <S.Buttons>
          <S.Confirm ref={confirmRef} type="submit" disabled={!canConfirm}>
            Use this address
          </S.Confirm>
          <S.Back onClick={onCancel}>Go back</S.Back>
        </S.Buttons>
      </S.Form>
    </S.StyledDialog>
  );
};

export default AddressReviewDialog;
