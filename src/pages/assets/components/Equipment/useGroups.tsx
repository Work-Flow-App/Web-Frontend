import React, { useState } from 'react';
import { Menu, MenuItem } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { assetGroupService, assetService } from '../../../../services/api';
import type { AssetResponse } from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Sheet } from '../../../../components/UI/Sheet/Sheet';
import * as S from './Equipment.styles';

export interface GroupInfo {
  id: number;
  name: string;
  count: number;
}

/** Making, renaming and deleting groups. Render `windows` once. */
export const useGroups = (assets: AssetResponse[], onChosen: (groupId: number | null) => void) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const [menu, setMenu] = useState<{ anchor: HTMLElement; group: GroupInfo } | null>(null);
  const [naming, setNaming] = useState<{ group?: GroupInfo } | null>(null);
  const [name, setName] = useState('');
  const [deleting, setDeleting] = useState<GroupInfo | null>(null);
  const [busy, setBusy] = useState(false);

  const askName = (group?: GroupInfo) => {
    setMenu(null);
    setName(group?.name ?? '');
    setNaming({ group });
  };
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['company', 'assets'] });

  const saveName = async (event: React.FormEvent) => {
    event.preventDefault();
    const wanted = name.trim();
    if (!wanted || busy || !naming) return;
    setBusy(true);
    try {
      if (naming.group) await assetGroupService.updateAssetGroup(naming.group.id, { name: wanted });
      else {
        const { data } = await assetGroupService.createAssetGroup({ name: wanted });
        if (data.id) onChosen(data.id);
      }
      showSuccess(naming.group ? 'Group renamed' : `${wanted} added`);
      setNaming(null);
      await refresh();
    } catch (error) {
      showError(extractErrorMessage(error, "That didn't save. Try again."));
    } finally {
      setBusy(false);
    }
  };

  /** The backend only deletes empty groups, so the tools are taken out first. */
  const remove = async () => {
    if (!deleting) return;
    try {
      for (const asset of assets.filter((other) => other.groupId === deleting.id)) await assetService.updateAsset(asset.id!, {});
      await assetGroupService.deleteAssetGroup(deleting.id);
      onChosen(null);
      showSuccess(`${deleting.name} deleted`);
    } catch (error) {
      showError(extractErrorMessage(error, "That didn't work. Try again."));
    } finally {
      setDeleting(null);
      await refresh();
    }
  };

  const windows = (
    <>
      <Menu anchorEl={menu?.anchor} open={menu !== null} onClose={() => setMenu(null)} slotProps={{ paper: { sx: { borderRadius: '18px', mt: 0.75, minWidth: 190 } } }}>
        <MenuItem onClick={() => askName(menu?.group)} sx={{ minHeight: 50, fontSize: 16, fontWeight: 600 }}>
          Rename
        </MenuItem>
        <MenuItem
          onClick={() => {
            setDeleting(menu!.group);
            setMenu(null);
          }}
          sx={{ minHeight: 50, fontSize: 16, fontWeight: 600 }}
        >
          Delete this group
        </MenuItem>
      </Menu>
      <Sheet open={naming !== null} labelledBy="group-title" width={460} onClose={() => !busy && setNaming(null)}>
        <S.Inside as="form" onSubmit={(event: React.FormEvent) => void saveName(event)}>
          <S.SheetHead>
            <h2 id="group-title">{naming?.group ? 'Rename this group' : 'New group'}</h2>
            <S.TextButton type="button" onClick={() => setNaming(null)}>
              Cancel
            </S.TextButton>
          </S.SheetHead>
          <S.TextBox autoFocus placeholder="Power tools" value={name} onChange={(e) => setName(e.target.value)} inputProps={{ 'aria-label': 'Group name', maxLength: 100 }} />
          <S.Big type="submit" disabled={!name.trim() || busy} sx={{ mt: 2 }}>
            {naming?.group ? 'Save' : 'Make the group'}
          </S.Big>
        </S.Inside>
      </Sheet>
      <AskDialog
        open={deleting !== null}
        title={`Delete “${deleting?.name}”?`}
        text={deleting?.count ? `Its ${deleting.count === 1 ? 'tool stays' : `${deleting.count} tools stay`}, without a group.` : 'It has no tools in it.'}
        choices={[
          { label: 'Keep it', look: 'plain', onPick: () => setDeleting(null) },
          { label: 'Delete', look: 'danger', onPick: remove },
        ]}
        onClose={() => setDeleting(null)}
      />
    </>
  );

  return { askName, openMenu: (anchor: HTMLElement, group: GroupInfo) => setMenu({ anchor, group }), windows };
};
