'use client';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import UserForm from '@/components/Forms/UserForm';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { Button, Typography } from '@mui/material';
import Loader from '@/components/common/Loader';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';

export default function Profile() {
  const { t } = useTranslation();
  const router = useRouter();
  const { status } = useSession();
  const { currentUser, isSessionLoading, isCurrentUserLoading } =
    useCurrentUser();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/signin');
    }
  }, [router, status]);

  const renderContent = () => {
    if (isSessionLoading || isCurrentUserLoading) {
      return <Loader />;
    }

    if (!currentUser) {
      return (
        <Typography className="font-semibold">{t('users.no_user')}</Typography>
      );
    }

    return (
      <div className="w-full">
        <UserForm user={currentUser} />
      </div>
    );
  };

  return (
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
          name: t('profile.my_profile'),
        }}
      />
      {renderContent()}
    </div>
  );
}
