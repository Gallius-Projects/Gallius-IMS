import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import type { SxProps, Theme } from '@mui/material/styles';
import type { FocusEventHandler, ReactNode } from 'react';
import dayjs, { type Dayjs } from 'dayjs';

interface MUIDatePickerProps {
  label?: string;
  placeholder?: string;
  name?: string;
  className?: string;
  popperClassName?: string;
  format?: string;
  value?: string | Date | Dayjs | null;
  onChange?: (value: string | null) => void;
  onBlur?: FocusEventHandler<HTMLDivElement>;
  error?: boolean;
  helperText?: ReactNode;
  sx?: SxProps<Theme>;
  popperSx?: SxProps<Theme>;
  minDate?: string | Date | Dayjs | null;
  maxDate?: string | Date | Dayjs | null;
  disabled?: boolean;
  required?: boolean;
}

function MUIDatePicker({
  label,
  placeholder,
  name,
  className,
  popperClassName,
  format = 'MM/DD/YYYY',
  value,
  onChange,
  onBlur,
  error,
  helperText,
  sx,
  popperSx,
  minDate,
  maxDate,
  disabled = false,
  required = false,
}: MUIDatePickerProps) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <DatePicker
        label={label}
        name={name}
        format={format}
        disabled={disabled}
        value={value ? dayjs(value) : null}
        onChange={(newValue: Dayjs | null) => {
          onChange?.(newValue?.isValid() ? newValue.toISOString() : null);
        }}
        minDate={minDate ? dayjs(minDate) : undefined}
        maxDate={maxDate ? dayjs(maxDate) : undefined}
        slotProps={{
          textField: {
            placeholder,
            className,
            fullWidth: true,
            size: 'small',
            required,
            error,
            helperText,
            onBlur,
            sx: {
              ...sx,
              width: '100%',

              '& .MuiPickersInputBase-root': {
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'inherit',
                transition: 'all 0.2s ease',
                outline: 'none',
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
              },

              '& .MuiPickersOutlinedInput-notchedOutline': {
                border: '1px solid var(--border)',
              },

              '& .MuiPickersInputBase-root:hover .MuiPickersOutlinedInput-notchedOutline': {
                borderColor: 'var(--border)',
              },

              '& .MuiPickersInputBase-root.Mui-focused .MuiPickersOutlinedInput-notchedOutline': {
                borderColor: '#3b82f6',
                borderWidth: '1px',
              },

              '& .MuiInputLabel-root': {
                color: 'var(--text-primary)',
                fontSize: '14px',
                fontFamily: 'inherit',
              },

              '& .MuiInputLabel-root.Mui-focused': {
                color: '#3b82f6',
              },

              '& .MuiSvgIcon-root': {
                color: 'var(--text-primary)',
                fontSize: '20px',
              },
            },
          },
          popper: {
            className: popperClassName,
            sx: popperSx,
          },
        }}
      />
    </LocalizationProvider>
  );
}

export default MUIDatePicker;
