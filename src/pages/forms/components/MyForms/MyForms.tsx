import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ButtonBase, Menu, MenuItem, Skeleton } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { FormFieldDtoRoleTargetEnum, FormFieldDtoTypeEnum, formService } from '../../../../services/api';
import type { FormTemplateRequest } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { Back, Bar } from '../FormSheet/FormSheet.styles';
import { SaveButton } from '../FormEditor/FormEditor.styles';
import { isHeading, toQuestions, versionsOf } from '../FormEditor/questions';
import { READY_FORMS, type ReadyForm } from '../FormEditor/readyForms';
import { Head, Problems, Strong } from '../TrafficLight/TrafficLight.styles';
import { Page } from '../../../../components/UI/WidePage/WidePage.styles';
import * as S from './MyForms.styles';
import { plural } from '../../../../utils/words';

const LINES = 3;
const editPage = (id: number | string, query = '') => `/company/forms/templates/${id}/builder${query}`;
const itemStyle = { minHeight: 50, fontSize: 16, fontWeight: 600 };
/** A few questions that show what a ready-made form is about: not the customer's details most of them start with. */
const taste = (ready: ReadyForm) => {
  const questions = ready.questions().filter((q) => q.who === FormFieldDtoRoleTargetEnum.Worker && q.kind !== FormFieldDtoTypeEnum.Date);
  return questions.slice(0, LINES).map((q) => q.text);
};
const count = (n: number) => plural(n, 'question');

/** The forms a company made, as sheets of paper, with ready-made ones to start from. */
export const MyForms: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const { data, isPending, isError, refetch } = useQuery(queries.formTemplates());
  const [menu, setMenu] = useState<{ anchor: HTMLElement; form: FormTemplateRequest; versions?: boolean } | null>(null);

  const [deleting, setDeleting] = useState<FormTemplateRequest | null>(null);
  // Kept while the window fades out, so its words don't change
  const [asked, setAsked] = useState<FormTemplateRequest | null>(null);

  const forms = useMemo(() => (data ?? []).filter((t) => !t.archived).sort((a, b) => (b.id ?? 0) - (a.id ?? 0)), [data]);
  const have = useMemo(() => new Set(forms.map((f) => f.name?.trim().toLowerCase())), [forms]);
  const older = menu ? versionsOf(data ?? [], menu.form).filter((t) => t.id !== menu.form.id) : [];

  const askToDelete = (form: FormTemplateRequest) => {
    setMenu(null);
    setAsked(form);
    setDeleting(form);
  };
  const remove = async () => {
    if (!deleting) return;
    try {
      await formService.deleteTemplate(deleting.id!);
      await client.invalidateQueries({ queryKey: queries.formTemplates().queryKey });
      showSuccess(`${deleting.name} deleted`);
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't delete the form. Please try again."));
    }
    setDeleting(null);
  };

  return (
    <Page>
      <Bar>
        <Back onClick={onBack}>
          <ArrowBackIosNewRoundedIcon fontSize="small" />
          Forms
        </Back>
      </Bar>
      <Head>
        <h1>My forms</h1>
        <SaveButton onClick={() => navigate(editPage('new'))}>
          <AddRoundedIcon sx={{ mr: 0.75, ml: -0.75 }} />
          New form
        </SaveButton>
      </Head>

      {isError && !data ? (
        <Problems>
          <p>Couldn’t load your forms.</p>
          <Strong onClick={() => void refetch()}>Try again</Strong>
        </Problems>
      ) : isPending ? (
        <S.Grid aria-busy="true" aria-label="Loading your forms">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} variant="rounded" height={236} sx={{ borderRadius: '10px' }} />
          ))}
        </S.Grid>
      ) : (
        <>
          {forms.length === 0 && <S.Lead>You have no forms yet. Start with a ready-made one below, or make your own.</S.Lead>}
          <S.Grid>
            {forms.map((form) => {
              const questions = toQuestions(form).filter((q) => !isHeading(q));
              return (
                <S.Sheet key={form.id}>
                  <ButtonBase className="paper" aria-label={`Change ${form.name}`} onClick={() => navigate(editPage(form.id!))}>
                    <b>{form.name}</b>
                    {form.description && <small>{form.description}</small>}
                    <span className="lines">
                      {questions.slice(0, LINES).map((q) => (
                        <span key={q.key}>{q.text}</span>
                      ))}
                    </span>
                    <small>{questions.length ? count(questions.length) : 'No questions yet'}</small>
                  </ButtonBase>
                  <S.More aria-label={`More for ${form.name}`} aria-haspopup="menu" onClick={(e) => setMenu({ anchor: e.currentTarget, form })}>
                    <MoreHorizRoundedIcon />
                  </S.More>
                </S.Sheet>
              );
            })}
          </S.Grid>

          <S.Heading>Ready-made forms</S.Heading>
          <S.Lead>Open one, change what you like, then save it. Read safety forms carefully: rules are different in each country and trade.</S.Lead>
          <S.Grid>
            {READY_FORMS.map((ready) => (
              <S.Sheet key={ready.id}>
                <ButtonBase className="paper" aria-label={`Use ${ready.name}`} onClick={() => navigate(editPage('new', `?ready=${ready.id}`))}>
                  <b>{ready.name}</b>
                  <small>{ready.about}</small>
                  <span className="lines">
                    {taste(ready).map((text) => (
                      <span key={text}>{text}</span>
                    ))}
                  </span>
                  <small>{have.has(ready.name.toLowerCase()) ? 'You have this one' : count(ready.questions().length)}</small>
                </ButtonBase>
              </S.Sheet>
            ))}
          </S.Grid>
        </>
      )}

      <Menu anchorEl={menu?.anchor} open={menu !== null} onClose={() => setMenu(null)} slotProps={{ paper: { sx: { borderRadius: '16px', minWidth: 220 } } }}>
        {menu?.versions
          ? older.map((version) => (
              <MenuItem key={version.id} sx={itemStyle} onClick={() => navigate(editPage(menu.form.id!, `?from=${version.id}`))}>
                Version {version.version}, {count(toQuestions(version).filter((q) => !isHeading(q)).length)}
              </MenuItem>
            ))
          : menu && [
              <MenuItem key="copy" sx={itemStyle} onClick={() => navigate(editPage('new', `?copy=${menu.form.id}`))}>
                Make a copy
              </MenuItem>,
              older.length > 0 && (
                <MenuItem key="older" sx={itemStyle} onClick={() => setMenu({ ...menu, versions: true })}>
                  Go back to an older version
                </MenuItem>
              ),
              <MenuItem key="delete" sx={{ ...itemStyle, color: 'error.main' }} onClick={() => askToDelete(menu.form)}>
                Delete
              </MenuItem>,
            ]}
      </Menu>

      <AskDialog
        open={deleting !== null}
        title={`Delete “${asked?.name}”?`}
        text="You won't be able to send it any more. Forms you already sent stay as they are."
        choices={[
          { label: 'Keep it', look: 'plain', onPick: () => setDeleting(null) },
          { label: 'Delete', look: 'danger', onPick: remove },
        ]}
        onClose={() => setDeleting(null)}
      />
    </Page>
  );
};
