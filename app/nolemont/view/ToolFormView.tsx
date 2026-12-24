'use client';

import ErrorAlert from '@/app/nolemont/components/ErrorAlert';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import {
  Alert,
  Autocomplete,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControlLabel,
  MenuItem,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import toast from 'react-hot-toast';
import { nolemontApi } from '@/app/nolemont/api';
import PiecesInput from '@/app/nolemont/components/PiecesInput';
import {
  ArticlePrefill,
  getInventoryDisplayName,
  getInventoryQuantity,
  InventoryBrand,
  InventoryCategory,
  InventoryItem,
  InventoryItemInput,
  ToolCatalogConfig,
} from '@/app/nolemont/types';
import { todayInput } from '@/app/nolemont/utils/format';
import {
  cleanSerialNumbers,
  findDuplicateSerialNumber,
  findExistingModel,
} from '@/app/nolemont/utils/inventoryPieces';

interface ToolFormViewProps {
  mode: 'create' | 'edit';
  itemId?: string;
}

const emptyItem = (): InventoryItemInput => ({
  code: '',
  name: '',
  brandId: '',
  modelNumber: '',
  catalogNumber: '',
  description: '',
  categoryId: '',
  powerSourceId: '',
  toolGroupId: '',
  toolTypeId: '',
  impactTypeId: '',
  imagePath: '',
  purchaseDate: todayInput(),
  vendor: '',
  invoiceNumber: '',
  unit: i18n.t('common.piece_unit'),
  serialTracked: true,
});

export default function ToolFormView({ mode, itemId }: ToolFormViewProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const isEdit = mode === 'edit';
  const [item, setItem] = useState<InventoryItemInput>(emptyItem);
  const [serialInputs, setSerialInputs] = useState(['']);
  const [quantity, setQuantity] = useState(1);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [categories, setCategories] = useState<InventoryCategory[]>([]);
  const [brands, setBrands] = useState<InventoryBrand[]>([]);
  const [prefills, setPrefills] = useState<ArticlePrefill[]>([]);
  const [config, setConfig] = useState<ToolCatalogConfig | null>(null);
  const [selectedPrefill, setSelectedPrefill] = useState<ArticlePrefill | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [
          categoryItems,
          brandItems,
          prefillItems,
          catalogConfig,
          inventoryItems,
          editedItem,
        ] = await Promise.all([
          nolemontApi.categories.list(),
          nolemontApi.brands.list(),
          nolemontApi.prefills.list(),
          nolemontApi.toolCatalogConfig.get(),
          nolemontApi.inventory.listAll(),
          isEdit && itemId ? nolemontApi.inventory.get(itemId) : null,
        ]);
        if (!active) return;
        setCategories(categoryItems);
        setBrands(brandItems);
        setPrefills(prefillItems);
        setInventory(inventoryItems);
        setConfig(catalogConfig);
        setItem(editedItem ?? emptyItem());
      } catch (loadError) {
        if (active)
          setError(
            loadError instanceof Error
              ? loadError.message
              : t('tools.form_unavailable')
          );
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [isEdit, itemId, t]);

  const visiblePrefills = useMemo(
    () =>
      prefills.filter(
        prefill =>
          prefill.status === 'ACTIVE' &&
          (!item.brandId || prefill.brandId === item.brandId)
      ),
    [item.brandId, prefills]
  );
  const availableTypes =
    config?.types.filter(type => type.groupId === item.toolGroupId) ?? [];

  // The same brand and model are the same tool: only new pieces are added.
  const existing = isEdit
    ? undefined
    : findExistingModel(inventory, item.brandId, item.modelNumber);
  const serialTracked = existing?.serialTracked ?? item.serialTracked;

  const setField = <K extends keyof InventoryItemInput>(
    key: K,
    value: InventoryItemInput[K]
  ) => setItem(previous => ({ ...previous, [key]: value }));

  const applyPrefill = (prefill: ArticlePrefill) => {
    setSelectedPrefill(prefill);
    setItem(previous => ({
      ...previous,
      name: prefill.name,
      brandId: prefill.brandId,
      modelNumber: prefill.modelNumber,
      catalogNumber: prefill.catalogNumber,
      categoryId: prefill.categoryId,
      powerSourceId: prefill.powerSourceId,
      toolGroupId: prefill.toolGroupId,
      toolTypeId: prefill.toolTypeId,
      impactTypeId: prefill.impactTypeId,
      imagePath: prefill.imagePath,
      vendor: prefill.brand,
    }));
  };

  const getPiecesError = (serialNumbers: string[]) => {
    if (!serialTracked) return null;
    if (serialNumbers.length === 0) return t('pieces.serial_required');
    const duplicate = findDuplicateSerialNumber(
      serialNumbers,
      existing?.serialNumbers
    );
    return duplicate
      ? t('pieces.serial_exists', { serialNumber: duplicate })
      : null;
  };

  const handleSubmit = async () => {
    const serialNumbers = cleanSerialNumbers(serialInputs);
    const missingFields = existing
      ? []
      : [
          !item.code.trim() && t('common.code'),
          !item.name.trim() && t('tools.tool_name'),
          !item.categoryId && t('tools.category'),
        ].filter(Boolean);
    const validationError = missingFields.length
      ? t('common.required_fields', { fields: missingFields.join(', ') })
      : isEdit
        ? null
        : getPiecesError(serialNumbers);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const pieces = { serialNumbers, quantity };
      let savedId: string;
      if (isEdit && itemId) {
        savedId = (await nolemontApi.inventory.update(itemId, item)).id;
        toast.success(t('tools.updated'));
      } else if (existing) {
        savedId = (await nolemontApi.inventory.addPieces(existing, pieces)).id;
        toast.success(t('pieces.added'));
      } else {
        savedId = (await nolemontApi.inventory.create({ ...item, ...pieces }))
          .id;
        toast.success(t('tools.created'));
      }
      router.push(`/tools/${savedId}`);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : t('tools.save_failed')
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!config) return <Alert severity="error">{error}</Alert>;

  const brandAndModel = (
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
      <TextField
        select
        label={t('tools.brand')}
        value={item.brandId}
        disabled={isEdit}
        onChange={event => {
          setField('brandId', event.target.value);
          setSelectedPrefill(null);
        }}
        sx={{ minWidth: 210 }}
      >
        <MenuItem value="">{t('tools.no_brand')}</MenuItem>
        {brands.map(brand => (
          <MenuItem key={brand.id} value={brand.id}>
            {brand.name}
          </MenuItem>
        ))}
      </TextField>

      {isEdit ? (
        <TextField
          label={t('tools.model')}
          value={item.modelNumber}
          disabled
          fullWidth
        />
      ) : (
        <Autocomplete<ArticlePrefill, false, false, true>
          freeSolo
          clearText={t('common.clear')}
          fullWidth
          options={visiblePrefills}
          value={selectedPrefill}
          inputValue={item.modelNumber}
          getOptionLabel={option =>
            typeof option === 'string'
              ? option
              : `${option.brand} ${option.modelNumber} ${option.name}${option.catalogNumber ? ` (${option.catalogNumber})` : ''}`
          }
          isOptionEqualToValue={(option, value) => option.id === value.id}
          onInputChange={(_event, value, reason) => {
            if (reason === 'input' || reason === 'clear') {
              setSelectedPrefill(null);
              setField('modelNumber', value);
            }
          }}
          onChange={(_event, value) => {
            if (typeof value === 'string') setField('modelNumber', value);
            else if (value) applyPrefill(value);
          }}
          renderOption={(props, option) => (
            <Box component="li" {...props} key={option.id} sx={{ gap: 1.5 }}>
              <Avatar
                variant="rounded"
                src={option.imagePath}
                sx={{ width: 48, height: 36 }}
              />
              <Box>
                <Typography variant="subtitle2">
                  {option.brand} {option.modelNumber}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {option.name}
                </Typography>
              </Box>
            </Box>
          )}
          renderInput={params => (
            <TextField
              {...params}
              label={t('tools.model')}
              placeholder={t('tools.model_placeholder')}
              helperText={t('tools.model_hint')}
            />
          )}
        />
      )}
    </Stack>
  );

  const pieces = (
    <Stack spacing={1.5}>
      <Divider />
      <Box>
        <Typography variant="h6" fontWeight={700}>
          {t('pieces.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('pieces.warehouse_hint')}
        </Typography>
      </Box>
      {!existing && (
        <FormControlLabel
          control={
            <Switch
              checked={item.serialTracked}
              onChange={(_event, checked) => setField('serialTracked', checked)}
            />
          }
          label={t('pieces.tracked')}
        />
      )}
      <PiecesInput
        serialTracked={serialTracked}
        serialNumbers={serialInputs}
        quantity={quantity}
        unit={existing?.unit ?? item.unit}
        hint={
          selectedPrefill?.serialNumberHint
            ? t('pieces.prefill_hint', {
                hint: selectedPrefill.serialNumberHint,
              })
            : undefined
        }
        onSerialNumbersChange={setSerialInputs}
        onQuantityChange={setQuantity}
      />
    </Stack>
  );

  const details = (
    <>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField
          label={t('common.code')}
          value={item.code}
          onChange={event => setField('code', event.target.value)}
          helperText={isEdit ? t('tools.code_fixed') : t('tools.code_hint')}
          disabled={isEdit}
          required
          fullWidth
        />
        <TextField
          label={t('tools.tool_name')}
          value={item.name}
          onChange={event => setField('name', event.target.value)}
          required
          fullWidth
        />
      </Stack>
      <TextField
        label={t('common.description')}
        value={item.description}
        onChange={event => setField('description', event.target.value)}
        helperText={t('tools.description_hint')}
        multiline
        minRows={2}
        fullWidth
      />
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField
          select
          label={t('tools.category')}
          value={item.categoryId}
          onChange={event => setField('categoryId', event.target.value)}
          required
          fullWidth
        >
          {categories.map(category => (
            <MenuItem key={category.id} value={category.id}>
              {category.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.power_source')}
          value={item.powerSourceId}
          onChange={event => setField('powerSourceId', event.target.value)}
          fullWidth
        >
          <MenuItem value="">{t('common.not_specified')}</MenuItem>
          {config.powerSources.map(option => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField
          select
          label={t('tools.tool_group')}
          value={item.toolGroupId}
          onChange={event => {
            setField('toolGroupId', event.target.value);
            setField('toolTypeId', '');
          }}
          fullWidth
        >
          <MenuItem value="">{t('common.not_specified')}</MenuItem>
          {config.groups.map(option => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.tool_type')}
          value={item.toolTypeId}
          onChange={event => setField('toolTypeId', event.target.value)}
          fullWidth
        >
          <MenuItem value="">{t('common.not_specified')}</MenuItem>
          {availableTypes.map(option => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label={t('tools.impact_type')}
          value={item.impactTypeId}
          onChange={event => setField('impactTypeId', event.target.value)}
          fullWidth
        >
          <MenuItem value="">{t('common.not_specified')}</MenuItem>
          {config.impactTypes.map(option => (
            <MenuItem key={option.id} value={option.id}>
              {option.name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField
          label={t('tools.catalog_number_sku')}
          value={item.catalogNumber}
          onChange={event => setField('catalogNumber', event.target.value)}
          fullWidth
        />
        <TextField
          label={t('common.unit')}
          value={item.unit}
          onChange={event => setField('unit', event.target.value)}
          helperText={t('tools.unit_hint')}
          fullWidth
        />
      </Stack>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField
          label={t('tools.purchase_date')}
          type="date"
          value={item.purchaseDate}
          onChange={event => setField('purchaseDate', event.target.value)}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />
        <TextField
          label={t('tools.vendor')}
          value={item.vendor}
          onChange={event => setField('vendor', event.target.value)}
          fullWidth
        />
        <TextField
          label={t('tools.invoice_number')}
          value={item.invoiceNumber}
          onChange={event => setField('invoiceNumber', event.target.value)}
          fullWidth
        />
      </Stack>
    </>
  );

  return (
    <Box
      sx={{
        bgcolor: 'grey.50',
        minHeight: '100%',
        borderRadius: 3,
        p: { xs: 2, md: 4 },
      }}
    >
      <Stack spacing={3}>
        <Box>
          <Button
            color="inherit"
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => router.push('/tools')}
            sx={{ mb: 1 }}
          >
            {t('tools.back')}
          </Button>
          <Typography variant="h4" fontWeight={700}>
            {isEdit ? t('tools.edit') : t('tools.add')}
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            {isEdit ? t('tools.edit_hint') : t('tools.create_hint')}
          </Typography>
        </Box>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, md: 3 },
            borderRadius: 3,
            border: theme => `1px solid ${theme.palette.divider}`,
          }}
        >
          <Stack spacing={2.5}>
            {brandAndModel}
            {existing ? (
              <Alert severity="info">
                {t('tools.existing_model', {
                  name: getInventoryDisplayName(existing),
                  code: existing.code,
                  quantity: getInventoryQuantity(existing),
                  unit: existing.unit,
                })}
              </Alert>
            ) : (
              details
            )}
            {!isEdit && pieces}
            <ErrorAlert message={error} />
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
              <Button
                color="inherit"
                onClick={() => router.push('/tools')}
                disabled={saving}
              >
                {t('common.cancel')}
              </Button>
              <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={saving}
              >
                {saving
                  ? t('common.saving')
                  : isEdit
                    ? t('common.save_changes')
                    : existing
                      ? t('pieces.add')
                      : t('tools.add')}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}
