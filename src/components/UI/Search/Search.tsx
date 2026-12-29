import { memo } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { Input } from '../Forms/Input';
import type { SearchProps, SearchSize } from './Search.types';
import * as S from './Search.styles';
import { rem } from '../Typography/utility';

const INPUT_HEIGHTS: Record<SearchSize, string> = {
  small: rem(36),
  medium: rem(44),
  large: rem(48),
};

export const Search = memo(
  ({
    placeholder = 'Search',
    value,
    onChange,
    onSearch,
    disabled = false,
    size = 'medium',
    width,
    className,
    styles,
  }: SearchProps) => {
    const methods = useForm({
      defaultValues: {
        search: value || '',
      },
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      onChange?.(newValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && onSearch) {
        const searchValue = methods.getValues('search');
        onSearch(searchValue);
      }
    };

    const inputStyles = {
      ...styles,
      input: {
        height: INPUT_HEIGHTS[size],
        ...styles?.input,
      },
    };

    return (
      <FormProvider {...methods}>
        <S.SearchContainer width={width} $size={size} className={className}>
          <Input
            name="search"
            placeholder={placeholder}
            disabled={disabled}
            hideErrorMessage
            fullWidth
            startAdornment={<S.SearchIcon />}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            styles={inputStyles}
          />
        </S.SearchContainer>
      </FormProvider>
    );
  }
);

Search.displayName = 'Search';
