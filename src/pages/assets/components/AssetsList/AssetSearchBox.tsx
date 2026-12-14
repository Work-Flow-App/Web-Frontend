import React, { useEffect, useRef, useState } from 'react';
import { Search } from '../../../../components/UI/Search';
import type { AssetTableRow } from './DataColumn';
import * as S from './AssetSearchBox.styles';

interface AssetSearchBoxProps {
  /** Change it to clear the box */
  resetKey: number;
  /** What is typed in the box */
  input: string;
  /** Best matches for `input`, best first */
  suggestions: AssetTableRow[];
  /** More assets are still loading, so a missing match may still come */
  stillLoading: boolean;
  onChange: (value: string) => void;
  /** Enter with no suggestion picked: search the table now */
  onSearch: (value: string) => void;
  onSelect: (asset: AssetTableRow) => void;
}

/** The asset search box, with a list of matching assets under it as you type. */
export const AssetSearchBox: React.FC<AssetSearchBoxProps> = ({
  resetKey,
  input,
  suggestions,
  stillLoading,
  onChange,
  onSearch,
  onSelect,
}) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setActiveIndex(-1);
  }, [input]);

  const showList = open && input.trim() !== '';

  const select = (asset: AssetTableRow) => {
    setOpen(false);
    onSelect(asset);
  };

  // Capture phase, so a picked suggestion handles Enter before the search box does
  const handleKeyDownCapture = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false);
    } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && suggestions.length > 0) {
      e.preventDefault();
      setOpen(true);
      const down = e.key === 'ArrowDown';
      const last = suggestions.length - 1;
      setActiveIndex((index) => {
        if (down) return index >= last ? 0 : index + 1;
        return index <= 0 ? last : index - 1;
      });
    } else if (e.key === 'Enter') {
      if (showList && suggestions[activeIndex]) {
        e.preventDefault();
        e.stopPropagation();
        select(suggestions[activeIndex]);
      } else {
        setOpen(false);
      }
    }
  };

  return (
    <S.SearchAnchor
      ref={anchorRef}
      onKeyDownCapture={handleKeyDownCapture}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <Search
        key={resetKey}
        placeholder="Search ID, name or tag"
        onChange={(value) => {
          onChange(value);
          setOpen(true);
        }}
        onSearch={onSearch}
        size="small"
      />
      <S.SuggestionPopper
        open={showList}
        anchorEl={anchorRef.current}
        placement="bottom-start"
        style={{ minWidth: anchorRef.current?.offsetWidth }}
      >
        <S.SuggestionList role="listbox" aria-label="Matching assets">
          {suggestions.length === 0 ? (
            <S.NoSuggestions>{stillLoading ? 'No matches yet. Still loading assets…' : 'No matching assets'}</S.NoSuggestions>
          ) : (
            suggestions.map((asset, index) => (
              <S.SuggestionItem
                key={asset.id}
                role="option"
                aria-selected={index === activeIndex}
                $active={index === activeIndex}
                // Keep focus in the box so it doesn't close before the click lands
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => select(asset)}
              >
                <S.SuggestionId>#{asset.assetRef ?? asset.id}</S.SuggestionId>
                <S.SuggestionText>
                  <S.SuggestionName>{asset.name}</S.SuggestionName>
                  {(asset.assetTag || asset.serialNumber) && (
                    <S.SuggestionMeta>{[asset.assetTag, asset.serialNumber].filter(Boolean).join(' · ')}</S.SuggestionMeta>
                  )}
                </S.SuggestionText>
              </S.SuggestionItem>
            ))
          )}
        </S.SuggestionList>
      </S.SuggestionPopper>
    </S.SearchAnchor>
  );
};
