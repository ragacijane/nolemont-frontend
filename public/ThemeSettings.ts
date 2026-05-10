import { createTheme } from '@mui/material';

const theme = createTheme({
  palette: {
    primary: {
      light: '#E8F0FF',
      main: '#1E5EFF',
      dark: '#174BCC',
      contrastText: '#FFFFFF',
    },
  },
  components: {
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(0, 0, 0, 0.14)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          boxShadow:
            '0px 3px 6px rgba(0, 0, 0, 0.1), 0px 6px 12px rgba(0, 0, 0, 0.1), 0px 1px 3px rgba(0, 0, 0, 0.1)',
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 30,
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          '&.Mui-checked, &.MuiCheckbox-indeterminate': {
            color: '#1E5EFF',
          },
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          '&.Mui-checked': {
            color: '#1E5EFF',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        input: {
          padding: '8.5px 14px',
        },
      },
    },
    MuiButton: {
      variants: [
        {
          props: { variant: 'simple' },
          style: {
            color: '#a4a4a4',
            '&:hover': {
              backgroundColor: 'transparent',
            },
          },
        },
        {
          props: { variant: 'text' },
          style: {
            textTransform: 'none',
            color: '#1E5EFF',
            '&:hover': {
              backgroundColor: 'transparent',
            },
          },
        },
        {
          props: { variant: 'contained-light' },
          style: {
            textTransform: 'none',
            backgroundColor: '#E8F0FF',
            color: '#1E5EFF',
            '&:hover': {
              backgroundColor: '#CADBFF',
              color: '#174BCC',
            },
            boxShadow: 'none',
            '&:hover, &:focus': {
              boxShadow: 'none',
            },
          },
        },
        {
          props: { variant: 'outlined' },
          style: {
            color: '#1E5EFF',
            borderColor: '#1E5EFF',
            textTransform: 'none',
            '&:hover': {
              backgroundColor: '#E8F0FF',
              borderColor: '#1E5EFF',
            },
            paddingLeft: '0.8rem',
            paddingRight: '0.8rem',
          },
        },
        {
          props: { variant: 'contained' },
          style: {
            backgroundColor: '#1E5EFF',
            textTransform: 'capitalize',
            '&:hover': {
              backgroundColor: '#174BCC',
            },
            boxShadow: 'none',
            '&:hover, &:focus': {
              boxShadow: 'none',
            },
          },
        },
      ],
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          '&:hover, &:not(:disabled):after, &:not(:disabled):before, :hover:not(.Mui-disabled, .Mui-error):before':
            {
              borderBottom: 'none',
            },
          borderRadius: 4,
        },
        input: {
          paddingBottom: 18,
        },
      },
    },
  },
});

export default theme;
