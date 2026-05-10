import React from 'react';
import { Controller } from 'react-hook-form';
import dayjs from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker, DatePickerProps } from '@mui/x-date-pickers/DatePicker';

interface ControllerDatePickerProps {
  name: string;
  control: any;
  defaultValue: dayjs.Dayjs | undefined | null;
  datePickerProps?: DatePickerProps<dayjs.Dayjs>;
  sx?: Record<string, any>;
  onChange?: (date: dayjs.Dayjs | null) => void;
}

const ControllerDatePicker = ({
  name,
  control,
  defaultValue,
  datePickerProps,
  sx,
  onChange,
}: ControllerDatePickerProps) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        render={({ field: { onChange: fieldOnChange, value } }) => {
          return (
            <DatePicker
              {...datePickerProps}
              value={
                value !== undefined && value !== null ? dayjs(value) : null
              }
              onChange={newValue => {
                fieldOnChange(newValue);
                if (onChange) {
                  onChange(newValue);
                }
              }}
              sx={sx}
            />
          );
        }}
      />
    </LocalizationProvider>
  );
};

export default ControllerDatePicker;
