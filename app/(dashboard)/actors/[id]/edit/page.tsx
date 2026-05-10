'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { getActor } from '@/core/api/actorsApi';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import Loader from '@/components/common/Loader';
import ActorForm from '@/components/Forms/ActorForm';
import { Button, Typography } from '@mui/material';
import { NotifiableError } from '@bugsnag/js';
import Bugsnag from '../../../../../bugsnag';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { ActorResponseDto } from '@/core/api-types';
import RequireAccess from '@/components/auth/RequireAccess';

export default function ActorUpdate({ params }: { params: { id: string } }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [actor, setActor] = useState<ActorResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchData = async () => {
    try {
      const actorData = await getActor(params.id);
      if (actorData) {
        setActor(actorData);
        setIsLoading(false);
      } else {
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching actor data:', error);
      Bugsnag.notify(error as NotifiableError);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    } else if (actor && actor != null) {
      return (
        <div className="w-full">
          <ActorForm actor={actor} setActor={setActor} />
        </div>
      );
    } else {
      return (
        <Typography className="font-semibold">
          {t('actors.no_actor')}
        </Typography>
      );
    }
  };

  return (
    <RequireAccess capability="canUpdateActor">
      <div className="w-full">
        <div className="flex mb-4">
          <Button
            onClick={() => router.back()}
            startIcon={<KeyboardArrowLeftIcon />}
            sx={{ color: '#000' }}
          >
            {t('general.back')}
          </Button>
        </div>
        <BreadcrumbComponent
          data={{
            name: actor?.name ?? '',
            breadcrumbs: [
              { name: t('general.administration'), link: '#' },
              {
                name: t('actors.actor'),
                link: '/actors',
              },
            ],
          }}
        />
        {renderContent()}
      </div>
    </RequireAccess>
  );
}
