import React, { useState } from 'react';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { jobService, type JobResponse, type JobTemplateFieldResponse } from '../../../../services/api';
import type { PlaceDetails } from '../../../../components/UI/GoogleMap/GoogleMap.types';
import { isAddressField, parseAddressFieldValue, rebuildFieldValuesForResend } from '../../../../utils/customAddressField';
import { isPhoneField } from '../../../../utils/customPhoneField';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Row } from '../JobOverview/JobOverview.styles';
import { Field, MainButton, QuietButton, TextField } from '../../../../components/UI/PageParts/PageParts.styles';
import { AddressPicker } from './AddressPicker';
import { answerText, fieldName, rawAnswer, sortFacts } from './facts';
import { FactTile } from './FactTile';
import { closeOnEscape } from './party';
import * as S from './JobDetailsSection.styles';

interface JobFactsProps {
  job: JobResponse;
  /** The template's name heads the section */
  title: string;
  fields: JobTemplateFieldResponse[];
  onJobUpdate: (job: JobResponse) => void;
}

/** Everything the job's template asks for. Tap one to add or change it. */
export const JobFacts: React.FC<JobFactsProps> = ({ job, title, fields, onJobUpdate }) => {
  const { showSuccess, showError } = useSnackbar();
  const [editing, setEditing] = useState<{ id: number; value: string } | null>(null);
  const [saving, setSaving] = useState(false);
  /** Going through what's missing: saving one opens the next */
  const [filling, setFilling] = useState(false);
  const { stories, tiles, needed } = sortFacts(job, fields);

  const close = () => {
    setEditing(null);
    setFilling(false);
  };
  const open = (field: JobTemplateFieldResponse) => {
    const raw = rawAnswer(job, field);
    setEditing({ id: field.id!, value: field.jobFieldType === 'DATE' ? raw.split('T')[0] : raw });
  };

  const send = async (field: JobTemplateFieldResponse, request: () => ReturnType<typeof jobService.patchJob>) => {
    setSaving(true);
    try {
      onJobUpdate((await request()).data);
      showSuccess('Saved');
      const next = filling && needed[needed.findIndex((f) => f.id === field.id) + 1];
      if (next) open(next);
      else close();
    } catch (err) {
      showError(extractErrorMessage(err, "Couldn't save it. Try again."));
    } finally {
      setSaving(false);
    }
  };

  const save = (field: JobTemplateFieldResponse) => {
    if (saving || !job.id || !editing) return;
    const key = String(field.id);
    const value = editing.value.trim();
    if (value === rawAnswer(job, field)) return close();
    return send(field, () => {
      if (value) return jobService.patchJob(job.id!, { fieldValues: { [key]: value } });
      // PATCH only adds to the answers, so clearing one means sending all the others again
      const rest = rebuildFieldValuesForResend(job.fieldValues, fields);
      delete rest[key];
      return jobService.updateJob(job.id!, { fieldValues: rest });
    });
  };

  const saveAddress = (field: JobTemplateFieldResponse, place: PlaceDetails) =>
    send(field, () =>
      jobService.patchJob(job.id!, {
        fieldValues: {
          [String(field.id)]: {
            street: place.streetLine || place.address || '',
            city: place.city || '',
            state: place.state || '',
            postalCode: place.postalCode || '',
            country: place.country || '',
            latitude: place.isManualAddressOnly ? null : (place.location?.lat ?? null),
            longitude: place.isManualAddressOnly ? null : (place.location?.lng ?? null),
          },
        },
      })
    );

  const input = (field: JobTemplateFieldResponse) => {
    const label = fieldName(field);
    const common = {
      autoFocus: true,
      'aria-label': label,
      value: editing?.value ?? '',
    };
    const change = (value: string) => setEditing({ id: field.id!, value });
    const type = field.jobFieldType;
    const choices =
      type === 'BOOLEAN'
        ? [
            ['true', 'Yes'],
            ['false', 'No'],
          ]
        : type === 'DROPDOWN' && field.options
          ? field.options.split(',').map((o) => [o.trim(), o.trim()])
          : null;
    if (choices) {
      const raw = rawAnswer(job, field);
      return (
        <S.Choice {...common} disabled={saving} onChange={(e) => change(e.target.value)}>
          <option value="">Not set</option>
          {/* An old answer that's no longer one of the choices */}
          {raw && !choices.some(([value]) => value === raw) && <option value={raw}>{raw}</option>}
          {choices.map(([value, text]) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </S.Choice>
      );
    }
    if (type === 'NUMBER' || type === 'DATE' || isPhoneField(field)) {
      // Numbers are typed as text: a number box drops the 0 at the front of "0300"
      const number = type === 'NUMBER';
      return (
        <Field
          {...common}
          // Not disabled: that would drop the cursor out of the box
          readOnly={saving}
          type={type === 'DATE' ? 'date' : number ? 'text' : 'tel'}
          inputMode={number ? 'decimal' : undefined}
          onChange={(e) => change(number ? e.target.value.replace(/[^0-9.-]/g, '') : e.target.value)}
        />
      );
    }
    return <TextField {...common} readOnly={saving} onChange={(e) => change(e.target.value)} />;
  };

  const editor = (field: JobTemplateFieldResponse) => {
    if (isAddressField(field)) {
      const old = parseAddressFieldValue(job.fieldValues?.[String(field.id)]);
      return (
        <S.FactForm key={field.id} as="div" onKeyDown={closeOnEscape(close)}>
          <strong>{fieldName(field)}</strong>
          <AddressPicker
            startText={answerText(job, field)}
            startPosition={old?.latitude != null && old.longitude != null ? { lat: old.latitude, lng: old.longitude } : undefined}
            saving={saving}
            onPick={(place) => saveAddress(field, place)}
            onCancel={close}
          />
        </S.FactForm>
      );
    }
    return (
      <S.FactForm
        key={field.id}
        onSubmit={(e: React.FormEvent) => {
          e.preventDefault();
          void save(field);
        }}
        onKeyDown={(e: React.KeyboardEvent<HTMLFormElement>) => {
          closeOnEscape(close)(e);
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.requestSubmit();
        }}
      >
        <strong>{fieldName(field)}</strong>
        {input(field)}
        <Row>
          {/* Not disabled while saving, so the focus stays in the form if it fails */}
          <MainButton type="submit" aria-disabled={saving}>
            {saving ? 'Saving' : filling && needed.length > 1 ? 'Save and next' : 'Save'}
          </MainButton>
          <QuietButton disabled={saving} onClick={close}>
            {filling ? 'Stop' : 'Cancel'}
          </QuietButton>
        </Row>
      </S.FactForm>
    );
  };

  const isOpen = (field: JobTemplateFieldResponse) => editing?.id === field.id;
  const empty = tiles.filter(({ text }) => !text).length;

  return (
    <S.Part aria-label={title}>
      <S.PartHead>
        <h3>{title}</h3>
        <S.Small>
          {fields.length === 1 ? '1 detail' : `${fields.length} details`} from the template
          {empty > 0 && `, ${empty === fields.length ? 'none filled in yet' : `${empty} still empty`}`}
        </S.Small>
      </S.PartHead>

      {needed.length > 0 && !filling && (
        <S.Needed>
          <div>
            <strong>{needed.length === 1 ? '1 thing missing' : `${needed.length} things missing`}</strong>
            {needed.slice(0, 3).map(fieldName).join(', ')}
            {needed.length > 3 && ` and ${needed.length - 3} more`}
          </div>
          <QuietButton
            onClick={() => {
              setFilling(true);
              open(needed[0]);
            }}
          >
            Fill in
          </QuietButton>
        </S.Needed>
      )}

      {stories.map(({ field, text }) =>
        isOpen(field) ? (
          editor(field)
        ) : (
          <S.Story key={field.id} onClick={() => open(field)} aria-label={`Change ${fieldName(field)}: ${text}`}>
            <small>{fieldName(field)}</small>
            {text}
          </S.Story>
        )
      )}
      {tiles.length > 0 && (
        <S.Facts>
          {tiles.map(({ field, text }) =>
            isOpen(field) ? (
              editor(field)
            ) : (
              <FactTile
                key={field.id}
                label={fieldName(field)}
                text={text}
                needed={Boolean(field.required)}
                onClick={() => open(field)}
              />
            )
          )}
        </S.Facts>
      )}
    </S.Part>
  );
};
