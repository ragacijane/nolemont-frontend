import '@mui/material/Button';

declare module '@mui/material/Button' {
  interface ButtonPropsVariantOverrides {
    'contained-light': true;
    simple: true;
  }
}
