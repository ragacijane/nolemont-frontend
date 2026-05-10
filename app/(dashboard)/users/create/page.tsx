'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import UserForm from '@/components/Forms/UserForm';
import { Button } from '@mui/material';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import RequireAccess from '@/components/auth/RequireAccess';

export default function UserCreate() {
  const { t } = useTranslation();
  const router = useRouter();

  const renderContent = () => {
    return (
      <div className="w-full">
        <UserForm />
      </div>
    );
  };

  return (
    <RequireAccess capability="canCreateUser">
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
            name: t('users.new_user'),
            breadcrumbs: [
              { name: t('general.administration'), link: '#' },
              {
                name: t('users.user'),
                link: '/users',
              },
            ],
          }}
        />
        {renderContent()}
      </div>
    </RequireAccess>
  );
}
