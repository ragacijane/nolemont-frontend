import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { FormProvider, useForm } from 'react-hook-form';
import { AxiosError } from 'axios';
import { Button, Chip, Typography } from '@mui/material';
import ControllerSelect from '../FormFields/ControllerSelect';
import ControllerTextField from '@/components/FormFields/ControllerTextField';
import Bugsnag from '../../bugsnag';
import toast from 'react-hot-toast';
import { ErrorResponse, extractErrorMessages } from '@/core/models/errorModel';
import ConfirmationDialog from '@/components/Dialog/ConfirmationDialog';
import Can from '@/components/auth/Can';
import {
  ActorResponseDto,
  CreateActorRequestDto,
  UpdateActorRequestDto,
} from '@/core/api-types';
import {
  createNewActor,
  deleteActor,
  getActorTypes,
  updateActor,
  verifyActor,
} from '@/core/api/actorsApi';

interface ActorFormProps {
  actor?: ActorResponseDto | null;
  setActor?: (actor: ActorResponseDto | null) => void;
}

interface ActorFormValues extends UpdateActorRequestDto {
  actorData: Omit<CreateActorRequestDto['actorData'], 'type'> & {
    type?: CreateActorRequestDto['actorData']['type'];
  };
  userData: CreateActorRequestDto['userData'];
}

const formatEnumLabel = (value: string) =>
  value
    .toLowerCase()
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const getStatusChipStyles = (status?: ActorResponseDto['status']) => {
  switch (status) {
    case 'ACTIVE':
      return {
        backgroundColor: '#DCFCE7',
        color: '#166534',
      };
    case 'INACTIVE':
      return {
        backgroundColor: '#E5E7EB',
        color: '#374151',
      };
    case 'SUSPENDED':
      return {
        backgroundColor: '#FEE2E2',
        color: '#991B1B',
      };
    default:
      return {
        backgroundColor: '#E5E7EB',
        color: '#374151',
      };
  }
};

const ActorForm = ({ actor, setActor }: ActorFormProps) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname() || '';
  const isCreateMode = pathname.includes('/create');
  const [actorTypes, setActorTypes] = useState<string[]>([]);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  const methods = useForm<ActorFormValues>({
    mode: 'onChange',
    defaultValues: {
      actorData: {
        type: actor?.type ?? undefined,
        name: actor?.name ?? '',
        externalActorCode: actor?.externalActorCode ?? '',
        gln: actor?.gln ?? '',
        countryCode: actor?.countryCode ?? '',
      },
      userData: {
        email: '',
        password: '',
        firstName: '',
        lastName: '',
      },
      type: actor?.type ?? undefined,
      name: actor?.name ?? '',
      externalActorCode: actor?.externalActorCode ?? '',
      gln: actor?.gln ?? '',
      countryCode: actor?.countryCode ?? '',
    },
  });

  const { control, getValues, reset } = methods;

  useEffect(() => {
    reset({
      actorData: {
        type: actor?.type ?? undefined,
        name: actor?.name ?? '',
        externalActorCode: actor?.externalActorCode ?? '',
        gln: actor?.gln ?? '',
        countryCode: actor?.countryCode ?? '',
      },
      userData: {
        email: '',
        password: '',
        firstName: '',
        lastName: '',
      },
      type: actor?.type ?? undefined,
      name: actor?.name ?? '',
      externalActorCode: actor?.externalActorCode ?? '',
      gln: actor?.gln ?? '',
      countryCode: actor?.countryCode ?? '',
    });
  }, [actor, reset]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const actorTypesData = await getActorTypes();

        if (actorTypesData) {
          setActorTypes(actorTypesData);
        }
      } catch (error) {
        console.error('Error fetching actor types:', error);
        Bugsnag.notify(error as Error);
      }
    };

    fetchData();
  }, []);

  const handleCreateNewActor = async () => {
    const values = getValues();

    const payload: CreateActorRequestDto = {
      actorData: {
        type: values.actorData.type!,
        name: values.actorData.name,
        externalActorCode: values.actorData.externalActorCode || undefined,
        gln: values.actorData.gln || undefined,
        countryCode: values.actorData.countryCode || undefined,
      },
      userData: {
        email: values.userData.email,
        password: values.userData.password,
        firstName: values.userData.firstName,
        lastName: values.userData.lastName,
      },
    };

    try {
      const newActor = await createNewActor(payload);

      if (newActor) {
        router.push('/actors');
        toast.success(t('actors.actor_create_success'));
      } else {
        toast.error(t('actors.actor_create_failed'));
        Bugsnag.notify('Failed to create new actor');
      }
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('412')) {
        toast.error(t('actors.actor_exists'));
        Bugsnag.notify('Actor already exists.');
      } else if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
        Bugsnag.notify(errorObj);
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          Bugsnag.notify(message);
        });
      }
    }
  };

  const handleUpdateActor = async () => {
    if (!actor?.id) {
      return;
    }

    const values = getValues();

    const payload: UpdateActorRequestDto = {
      type: values.type,
      name: values.name,
      externalActorCode: values.externalActorCode || undefined,
      gln: values.gln || undefined,
      countryCode: values.countryCode || undefined,
    };

    try {
      const updatedActor = await updateActor(actor.id, payload);

      if (updatedActor) {
        toast.success(t('actors.actor_update_success'));
        return updatedActor;
      }

      toast.error(t('actors.actor_update_failed'));
      Bugsnag.notify('Failed to update actor');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
        Bugsnag.notify(errorObj);
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          Bugsnag.notify(message);
        });
      }
    }
  };

  const handleActivateActor = async () => {
    if (!actor?.id) {
      return;
    }

    try {
      const verifiedActor = await verifyActor(actor.id);

      if (verifiedActor) {
        setActor?.(verifiedActor);
        toast.success(t('actors.actor_activate_success'));
        router.refresh();
        return verifiedActor;
      }

      toast.error(t('actors.actor_activate_failed'));
      Bugsnag.notify('Failed to activate actor');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
        Bugsnag.notify(errorObj);
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
          Bugsnag.notify(message);
        });
      } else {
        toast.error(t('actors.actor_activate_failed'));
        Bugsnag.notify(errorObj);
      }
    }
  };

  const handleDeleteActor = async () => {
    if (!actor?.id) {
      return;
    }

    try {
      await deleteActor(actor.id);
      setOpenDeleteDialog(false);
      toast.success(t('actors.actor_delete_success'));
      router.push('/actors');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;

      if (errorObj.message.includes('500')) {
        toast.error(t('general.unexpected_error'));
      } else {
        toast.error(t('actors.actor_delete_failed'));
      }

      Bugsnag.notify(errorObj);
    }
  };

  return (
    <div className="w-1/2">
      <FormProvider {...methods}>
        <div className="w-full flex mt-8">
          <div className="pr-8 w-2/6">
            <Typography style={{ fontWeight: 'bold' }}>
              {t('general.basic_info')}
            </Typography>
          </div>

          <div className="w-4/6">
            <div className="mb-4">
              <Typography>{t('general.name')}</Typography>
              <ControllerTextField
                name={isCreateMode ? 'actorData.name' : 'name'}
                control={control}
                defaultValue={actor?.name ?? ''}
              />
            </div>
            <div className="mb-4">
              <Typography>Type</Typography>
              <ControllerSelect
                control={control}
                name={isCreateMode ? 'actorData.type' : 'type'}
                defaultValue={actor?.type ?? ''}
                options={actorTypes.map(type => ({
                  label: formatEnumLabel(type),
                  value: type,
                }))}
              />
            </div>
            <div className="mb-4">
              <Typography>External Actor Code</Typography>
              <ControllerTextField
                name={
                  isCreateMode
                    ? 'actorData.externalActorCode'
                    : 'externalActorCode'
                }
                control={control}
                defaultValue={actor?.externalActorCode ?? ''}
              />
            </div>
            <div className="mb-4">
              <Typography>GLN</Typography>
              <ControllerTextField
                name={isCreateMode ? 'actorData.gln' : 'gln'}
                control={control}
                defaultValue={actor?.gln ?? ''}
              />
            </div>
            <div className="mb-4">
              <Typography>Country Code</Typography>
              <ControllerTextField
                name={isCreateMode ? 'actorData.countryCode' : 'countryCode'}
                control={control}
                defaultValue={actor?.countryCode ?? ''}
              />
            </div>
          </div>
        </div>

        {isCreateMode && (
          <div className="w-full flex mt-16">
            <div className="pr-8 w-2/6">
              <Typography style={{ fontWeight: 'bold' }}>
                {t('users.user')}
              </Typography>
            </div>

            <div className="w-4/6">
              <div className="mb-4">
                <Typography>{t('users.first_name')}</Typography>
                <ControllerTextField
                  name="userData.firstName"
                  control={control}
                  defaultValue=""
                />
              </div>
              <div className="mb-4">
                <Typography>{t('users.last_name')}</Typography>
                <ControllerTextField
                  name="userData.lastName"
                  control={control}
                  defaultValue=""
                />
              </div>
              <div className="mb-4">
                <Typography>{t('profile.email')}</Typography>
                <ControllerTextField
                  name="userData.email"
                  type="email"
                  control={control}
                  defaultValue=""
                />
              </div>
              <div className="mb-4">
                <Typography>{t('users.password')}</Typography>
                <ControllerTextField
                  name="userData.password"
                  control={control}
                  type="password"
                  defaultValue=""
                />
              </div>
            </div>
          </div>
        )}

        {!isCreateMode && actor?.status && (
          <div className="w-full flex mt-16">
            <div className="pr-8 w-2/6">
              <Typography style={{ fontWeight: 'bold' }}>Status</Typography>
            </div>

            <div className="w-4/6 flex items-center justify-between gap-4">
              <Chip
                label={formatEnumLabel(actor.status)}
                size="small"
                sx={{
                  ...getStatusChipStyles(actor.status),
                  fontWeight: 600,
                  borderRadius: '999px',
                }}
              />

              <div className="ml-auto">
                {actor.status === 'INACTIVE' && (
                  <Can capability="canUpdateActor">
                    <Button variant="contained" onClick={handleActivateActor}>
                      {t('actors.activate_actor')}
                    </Button>
                  </Can>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-16 pt-8 border-t-2 border-gray-300 flex justify-between">
          <div>
            {!isCreateMode && (
              <Can capability="canUpdateActor">
                <Button
                  color="error"
                  onClick={() => setOpenDeleteDialog(true)}
                  sx={{ fontWeight: 600 }}
                >
                  {t('actors.delete_actor')}
                </Button>
              </Can>
            )}
          </div>
          <Can capability={isCreateMode ? 'canCreateActor' : 'canUpdateActor'}>
            <Button
              variant="contained"
              onClick={() => {
                if (isCreateMode) {
                  handleCreateNewActor();
                } else {
                  handleUpdateActor();
                }
              }}
            >
              {t('general.save')}
            </Button>
          </Can>
        </div>
        <ConfirmationDialog
          open={openDeleteDialog}
          title="Are you sure?"
          description={t('actors.delete_actor_content')}
          confirmLabel={t('general.submit')}
          cancelLabel={t('general.cancel')}
          confirmColor="error"
          onClose={() => setOpenDeleteDialog(false)}
          onConfirm={handleDeleteActor}
        />
      </FormProvider>
    </div>
  );
};

export default ActorForm;
