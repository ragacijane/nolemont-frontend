'use client';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { AxiosError } from 'axios';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import toast from 'react-hot-toast';
import { getActors } from '@/core/api/actorApi';
import { signupUser } from '@/core/api/signupApi';
import {
  CreateUserRequestDto,
  ActorListItemResponseDto,
} from '@/core/api-types';
import { ErrorResponse, extractErrorMessages } from '@/core/models/errorModel';

type CreateUserSignUpFormData = CreateUserRequestDto;

const initialFormData: CreateUserSignUpFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  actorId: '',
};

export default function UserSignUpPage() {
  const router = useRouter();
  const [formData, setFormData] =
    useState<CreateUserSignUpFormData>(initialFormData);
  const [actors, setActors] = useState<ActorListItemResponseDto[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const actorsData = await getActors();

        setActors(actorsData ?? []);
      } catch (error) {
        console.error('Error fetching signup options:', error);
        toast.error('Failed to load signup options.');
      }
    };

    void fetchOptions();
  }, []);

  const updateField = (
    field: keyof CreateUserSignUpFormData,
    value: string
  ) => {
    setFormData(previous => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const payload: CreateUserRequestDto = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      password: formData.password,
      actorId: formData.actorId,
    };

    try {
      await signupUser(payload);
      toast.success('User account created successfully.');
      router.push('/signin');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('412')) {
        toast.error('User with this email already exists.');
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
        });
      } else {
        toast.error('Failed to create user account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-primary-50 bg-opacity-20">
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-8">
        <Link
          href="/"
          className="mb-6 flex items-center text-2xl font-semibold text-gray-900 dark:text-white"
        >
          <Image
            src="/images/logo/zl-lab.png"
            alt="logo"
            width={50}
            height={50}
            className="mr-2 w-16"
          />
          Zentrix Lab
        </Link>

        <Card
          elevation={3}
          sx={{
            width: '100%',
            borderRadius: 3,
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            <Stack spacing={3}>
              <Box>
                <Typography variant="h5" fontWeight={700} gutterBottom>
                  User sign up
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Create a user account by filling out the form below.
                </Typography>
              </Box>

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={2}>
                  <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextField
                      id="firstName"
                      label="First name"
                      size="small"
                      value={formData.firstName}
                      onChange={event =>
                        updateField('firstName', event.target.value)
                      }
                      required
                      fullWidth
                    />
                    <TextField
                      id="lastName"
                      label="Last name"
                      size="small"
                      value={formData.lastName}
                      onChange={event =>
                        updateField('lastName', event.target.value)
                      }
                      required
                      fullWidth
                    />
                  </Box>

                  <TextField
                    id="email"
                    label="Email"
                    type="email"
                    size="small"
                    value={formData.email}
                    onChange={event => updateField('email', event.target.value)}
                    required
                    fullWidth
                  />

                  <TextField
                    id="password"
                    label="Password"
                    type="password"
                    size="small"
                    value={formData.password}
                    onChange={event => updateField('password', event.target.value)}
                    required
                    fullWidth
                  />

                  <FormControl fullWidth size="small" required>
                    <InputLabel id="actorId-label">Actor</InputLabel>
                    <Select
                      labelId="actorId-label"
                      id="actorId"
                      value={formData.actorId}
                      label="Actor"
                      onChange={event => updateField('actorId', event.target.value)}
                    >
                      <MenuItem value="">Select actor</MenuItem>
                      {actors.map(actor => (
                        <MenuItem key={actor.id} value={actor.id}>
                          {actor.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={isSubmitting}
                    sx={{ mt: 1, py: 1.25 }}
                  >
                    {isSubmitting ? 'Creating account...' : 'Create user account'}
                  </Button>
                </Stack>
              </Box>

              <Button component={Link} href="/signin" variant="text">
                Back to signin
              </Button>
            </Stack>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
