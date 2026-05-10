'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { getUser } from '@/core/api/userApi';
import BreadcrumbComponent from '@/components/Breadcrumbs';
import Loader from '@/components/common/Loader';
import UserForm from '@/components/Forms/UserForm';
import { Button, Typography } from '@mui/material';
import { NotifiableError } from '@bugsnag/js';
import Bugsnag from '../../../../../bugsnag';
import KeyboardArrowLeftIcon from '@mui/icons-material/KeyboardArrowLeft';
import { UserResponseDto } from '@/core/api-types';
import RequireAccess from '@/components/auth/RequireAccess';
import { useCapabilities } from '@/components/auth/useCapabilities';

export default function UserUpdate({ params }: { params: { id: string } }) {
  const { t } = useTranslation();
  const router = useRouter();
  const capabilities = useCapabilities();
  const [user, setUser] = useState<UserResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchData = async () => {
    try {
      const userData = await getUser(params.id);
      if (userData) {
        setUser(userData);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      Bugsnag.notify(error as NotifiableError);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (!isLoading && user && !capabilities.canUpdateUser(user)) {
      router.replace('/403');
    }
  }, [capabilities, isLoading, router, user]);

  const renderContent = () => {
    if (isLoading) {
      return <Loader />;
    } else if (user && user != null) {
      return (
        <div className="w-full">
          <UserForm user={user} setUser={setUser} />
        </div>
      );
    } else {
      return (
        <Typography className="font-semibold">{t('users.no_user')}</Typography>
      );
    }
  };

  return (
    <RequireAccess capability="canViewUsers">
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
            name: `${user?.firstName ?? ''} (${user?.lastName ?? ''})`,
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
