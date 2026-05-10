import {
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  ListItemIcon,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const handleChangeLanguage = (event: SelectChangeEvent<string>) => {
    const selectedLanguage = event.target.value;
    i18n.changeLanguage(selectedLanguage);
    localStorage.setItem('selectedLanguage', selectedLanguage);
  };

  useEffect(() => {
    const savedLanguage = localStorage.getItem('selectedLanguage');
    if (savedLanguage) {
      i18n.changeLanguage(savedLanguage);
    }
  }, [i18n]);

  return (
    <div>
      <FormControl fullWidth size="small">
        <Select
          id="language-select"
          value={i18n.language}
          onChange={handleChangeLanguage}
        >
          <MenuItem value={'en'}>
            <ListItemIcon>
              <span className={`fi fis fi-gb rounded-lg text-lg`} />
            </ListItemIcon>
            English
          </MenuItem>
          <MenuItem value={'sr'}>
            <ListItemIcon>
              <span className={`fi fis fi-rs rounded-lg text-lg`} />
            </ListItemIcon>
            Serbian
          </MenuItem>
        </Select>
      </FormControl>
    </div>
  );
}
