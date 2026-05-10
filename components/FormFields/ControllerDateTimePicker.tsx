import React from 'react';
import { Controller } from 'react-hook-form';
import dayjs from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import {
  DateTimePicker,
  DateTimePickerProps,
} from '@mui/x-date-pickers/DateTimePicker';

interface ControllerDateTimePickerProps {
  name: string;
  control: any;
  defaultValue: dayjs.Dayjs | undefined | null;
  dateTimePickerProps?: DateTimePickerProps<dayjs.Dayjs>;
  sx?: Record<string, any>;
  onChange?: (date: dayjs.Dayjs | null) => void;
}

const ControllerDateTimePicker = ({
  name,
  control,
  defaultValue,
  dateTimePickerProps,
  sx,
  onChange,
}: ControllerDateTimePickerProps) => {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        render={({ field: { onChange: fieldOnChange, value } }) => {
          return (
            <DateTimePicker
              {...dateTimePickerProps}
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

export default ControllerDateTimePicker;
