import React from 'react';
import { Controller } from 'react-hook-form';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { ControllerOptionsData } from '@/core/models/controllerDataModel';

/**
 * Props for the ControllerSelect component
 * @category Components
 */
interface SelectFieldProps {
  /** Default value for the select field */
  defaultValue?: string | number;
  /** Field name for form control */
  name: string;
  /** React Hook Form control object */
  control: any;
  /** Array of options to display in the select dropdown */
  options?: ControllerOptionsData[];
  /** Whether the select field is disabled */
  disabled?: boolean;
}

/**
 * Controlled select field component that integrates React Hook Form with Material-UI Select.
 *
 * Features:
 * - Full integration with React Hook Form for form validation and state management
 * - Material-UI Select with MenuItem options
 * - Support for string and number values
 * - Disabled state support
 * - Small size for consistent form styling
 * - Full width layout
 *
 * @param defaultValue - Default value for the select field
 * @param name - Field name for form control
 * @param control - React Hook Form control object
 * @param options - Array of options to display in the select dropdown
 * @param disabled - Whether the select field is disabled
 * @returns React component for controlled select input
 *
 * @category Components
 * @example
 * ```tsx
 * import { useForm } from 'react-hook-form';
 *
 * const { control } = useForm();
 *
 * const roleOptions = [
 *   { label: 'Admin', value: 'admin' },
 *   { label: 'User', value: 'user' },
 *   { label: 'Guest', value: 'guest' }
 * ];
 *
 * <ControllerSelect
 *   name="role"
 *   control={control}
 *   options={roleOptions}
 *   defaultValue="user"
 * />
 * ```
 */
const ControllerSelect = ({
  defaultValue,
  name,
  control,
  options,
  disabled = false,
}: SelectFieldProps) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValue}
      render={({ field }) => (
        <Select
          {...field}
          id={name}
          fullWidth
          size="small"
          onChange={e => {
            field.onChange(e);
          }}
          disabled={disabled}
        >
          {options?.map(option => (
            <MenuItem key={String(option.value)} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      )}
    />
  );
};

export default ControllerSelect;
