import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import SearchIcon from '@mui/icons-material/Search';
import type { SidebarItem } from './Sidebar.types';
import * as S from './SidebarJumpPalette.styles';

export interface JumpPaletteAction {
  id: string;
  label: string;
  hint?: string;
  onSelect: () => void;
}

interface JumpEntry {
  id: string;
  label: string;
  section: string;
  search: string;
  icon?: React.ReactNode;
  run: () => void;
}

interface SidebarJumpPaletteProps {
  open: boolean;
  onClose: () => void;
  items: SidebarItem[];
  actions?: JumpPaletteAction[];
}

/**
 * "Jump to…" quick search: type a page name and press Enter.
 * It only searches the menu, so it needs no backend and loads nothing extra.
 */
export const SidebarJumpPalette: React.FC<SidebarJumpPaletteProps> = ({ open, onClose, items, actions = [] }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
    }
  }, [open]);

  const entries = useMemo<JumpEntry[]>(() => {
    const list: JumpEntry[] = [];
    items.forEach((item) => {
      if (item.href) {
        list.push({
          id: item.id,
          label: item.label,
          section: item.group ?? 'Go to',
          search: `${item.label} ${item.altLabel ?? ''}`,
          icon: item.icon,
          run: () => navigate(item.href as string),
        });
      }
      item.children?.forEach((child) => {
        if (!child.href) return;
        list.push({
          id: child.id,
          label: child.label,
          section: item.label,
          search: `${child.label} ${child.altLabel ?? ''} ${item.label} ${item.altLabel ?? ''}`,
          icon: child.icon ?? item.icon,
          run: () => navigate(child.href as string),
        });
      });
    });
    actions.forEach((a) =>
      list.push({ id: a.id, label: a.label, section: 'Do something', search: a.label, run: a.onSelect })
    );
    return list;
  }, [items, actions, navigate]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.search.toLowerCase().includes(q));
  }, [entries, query]);

  useEffect(() => {
    setSelected((s) => Math.min(s, Math.max(0, results.length - 1)));
  }, [results.length]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const choose = (entry?: JumpEntry) => {
    if (!entry) return;
    onClose();
    entry.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[selected]);
    }
  };

  let lastSection = '';
  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-label="Jump to"
      slotProps={{ paper: { sx: S.paperSx } }}
      sx={{ '& .MuiDialog-container': { alignItems: 'flex-start', pt: '12vh' } }}
    >
      <S.SearchRow>
        <SearchIcon />
        <S.SearchInput
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Jump to a page"
          aria-label="Jump to a page"
          autoComplete="off"
        />
      </S.SearchRow>
      <S.ResultList ref={listRef} role="listbox">
        {results.length === 0 && <S.Empty>Nothing matches “{query}”. Try a menu name like Jobs or Clients.</S.Empty>}
        {results.map((entry, index) => {
          const showHeader = entry.section !== lastSection;
          lastSection = entry.section;
          return (
            <React.Fragment key={entry.id}>
              {showHeader && <S.SectionLabel>{entry.section}</S.SectionLabel>}
              <S.ResultButton
                type="button"
                role="option"
                aria-selected={index === selected}
                onMouseMove={() => setSelected(index)}
                onClick={() => choose(entry)}
              >
                <span className="jump-icon">{entry.icon}</span>
                {entry.label}
              </S.ResultButton>
            </React.Fragment>
          );
        })}
      </S.ResultList>
      <S.FooterRow>
        <span>↑ ↓ to choose</span>
        <span>Enter to open</span>
        <span>Esc to close</span>
      </S.FooterRow>
    </Dialog>
  );
};
