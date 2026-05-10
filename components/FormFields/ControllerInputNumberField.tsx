import React from 'react';
import { Controller } from 'react-hook-form';
import OutlinedInput from '@mui/material/OutlinedInput';

interface ControllerInputNumberFieldProps {
  name: string;
  control: any;
  placeholder?: string;
  disabled?: boolean;
  onChange?: (value: number | undefined) => void;
  defaultValue?: number | string;
}

const ControllerInputNumberField = ({
  name,
  control,
  placeholder,
  disabled = false,
  onChange,
  defaultValue,
}: ControllerInputNumberFieldProps) => {
  return (
    <Controller
      name={name}
      defaultValue={defaultValue}
      control={control}
      render={({ field }) => (
        <OutlinedInput
          {...field}
          id={name}
          size="small"
          type="number"
          fullWidth
          placeholder={placeholder ?? ''}
          disabled={disabled}
          onChange={e => {
            const input = e.target.value.trim();
            const value = input === '' ? undefined : parseFloat(input);
            field.onChange(value);
            if (onChange) {
              onChange(value);
            }
          }}
        />
      )}
    />
  );
};

export default ControllerInputNumberField;
