import React from 'react';
import { Controller } from 'react-hook-form';
import TextField, { TextFieldProps } from '@mui/material/TextField';

type ControllerTextFieldValue =
  | string
  | number
  | null
  | boolean
  | Record<string, unknown>;

/**
 * Props for the ControllerTextField component
 * @category Components
 */
interface ControllerTextFieldProps {
  /** Field name for form control */
  name: string;
  /** Input type (text, email, password, etc.) */
  type?: string;
  /** React Hook Form control object */
  control: any;
  /** Additional TextField props from Material-UI */
  textFieldProps?: TextFieldProps;
  /** TextField variant style */
  variant?: 'outlined' | 'filled';
  /** Placeholder text for the input */
  placeholder?: string;
  /** Input props for customization */
  InputProps?: TextFieldProps['InputProps'];
  /** Whether the field is disabled */
  disabled?: boolean;
  /** Custom onChange handler */
  onChange?: (value: any) => void;
  /** Default value for the field */
  defaultValue?: ControllerTextFieldValue;
  /** Function to call when Enter key is pressed */
  onEnter?: () => void;
  /** Whether to auto-focus the field */
  autoFocus?: boolean;
  /** Whether the field is read-only */
  readOnly?: boolean;
  /** Custom styling object */
  sx?: Record<string, any>;
}

/**
 * Controlled text field component that integrates React Hook Form with Material-UI TextField.
 *
 * Features:
 * - Full integration with React Hook Form for form validation and state management
 * - Material-UI TextField with customizable styling and variants
 * - Support for different input types (text, email, password, etc.)
 * - Enter key handling for form submission
 * - Read-only and disabled states
 * - Custom styling and placeholder text
 * - Auto-focus capability
 *
 * @param name - Field name for form control
 * @param type - Input type (text, email, password, etc.)
 * @param control - React Hook Form control object
 * @param textFieldProps - Additional TextField props
 * @param variant - TextField variant style
 * @param placeholder - Placeholder text
 * @param InputProps - Input props for customization
 * @param disabled - Whether the field is disabled
 * @param onChange - Custom onChange handler
 * @param defaultValue - Default value for the field
 * @param onEnter - Function to call when Enter key is pressed
 * @param autoFocus - Whether to auto-focus the field
 * @param readOnly - Whether the field is read-only
 * @param sx - Custom styling object
 * @returns React component for controlled text input
 *
 * @category Components
 * @example
 * ```tsx
 * import { useForm } from 'react-hook-form';
 *
 * const { control } = useForm();
 *
 * <ControllerTextField
 *   name="email"
 *   type="email"
 *   control={control}
 *   placeholder="Enter your email"
 *   variant="outlined"
 *   onEnter={() => console.log('Enter pressed')}
 * />
 * ```
 */
const ControllerTextField = ({
  name,
  type,
  control,
  textFieldProps,
  variant,
  placeholder,
  InputProps,
  disabled = false,
  onChange,
  defaultValue,
  onEnter,
  autoFocus,
  readOnly = false,
  sx,
}: ControllerTextFieldProps) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onEnter && onEnter();
    }

    textFieldProps?.onKeyDown?.(e as React.KeyboardEvent<HTMLDivElement>);
  };

  return (
    <Controller
      name={name}
      defaultValue={defaultValue ?? ''}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          id={name}
          size="small"
          type={type}
          fullWidth
          autoFocus={autoFocus ?? false}
          variant={variant ?? 'outlined'}
          InputProps={{
            ...textFieldProps?.InputProps,
            ...InputProps,
            readOnly,
          }}
          multiline={textFieldProps?.multiline || false}
          rows={textFieldProps?.rows}
          placeholder={placeholder ?? ''}
          disabled={disabled}
          onChange={e => {
            field.onChange(e);
            if (onChange) {
              onChange(e);
            }
          }}
          onKeyDown={handleKeyDown}
          sx={sx}
        />
      )}
    />
  );
};

export default ControllerTextField;
