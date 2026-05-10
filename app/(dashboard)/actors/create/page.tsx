'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import ActorForm from '@/components/Forms/ActorForm';
import { Button } from '@mui/material';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import RequireAccess from '@/components/auth/RequireAccess';

export default function ActorCreate() {
  const { t } = useTranslation();
  const router = useRouter();

  const renderContent = () => {
    return (
      <div className="w-full">
        <ActorForm />
      </div>
    );
  };

  return (
    <RequireAccess capability="canCreateActor">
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
            name: t('actors.new_actor'),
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
