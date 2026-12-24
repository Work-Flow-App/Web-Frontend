import styled from '@emotion/styled';
import { floowColors } from '../../theme/colors';

export const ModalBody = styled.div`
  padding: 24px;
`;

export const FormRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Label = styled.label`
  font-size: 14px;
  font-weight: 500;
  color: ${floowColors.text.label};
`;

export const Required = styled.span`
  color: ${floowColors.red.main};
  margin-left: 2px;
`;

export const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  border: 1px solid ${floowColors.border.input};
  border-radius: 6px;
  font-size: 14px;
  color: ${floowColors.text.heading};
  background-color: ${floowColors.white};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    border-color: ${floowColors.border.inputHover};
  }

  &:focus {
    outline: none;
    border-color: ${floowColors.border.inputFocus};
    box-shadow: 0 0 0 3px ${floowColors.shadow.focus};
  }
`;
