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
import { getActorTypes } from '@/core/api/actorsApi';
import { signupActor } from '@/core/api/signupApi';
import { CreateActorRequestDto } from '@/core/api-types';
import { ErrorResponse, extractErrorMessages } from '@/core/models/errorModel';

type ActorSignUpActorData = Omit<CreateActorRequestDto['actorData'], 'type'> & {
  type?: CreateActorRequestDto['actorData']['type'];
};

type ActorSignUpUserData = CreateActorRequestDto['userData'];

interface ActorSignUpFormData {
  actorData: ActorSignUpActorData;
  userData: ActorSignUpUserData;
}

const initialFormData: ActorSignUpFormData = {
  actorData: {
    type: undefined,
    name: '',
    externalActorCode: '',
    gln: '',
    countryCode: '',
  },
  userData: {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  },
};

export default function ActorSignUpPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ActorSignUpFormData>(initialFormData);
  const [actorTypes, setActorTypes] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchActorTypes = async () => {
      try {
        const actorTypesData = await getActorTypes();
        setActorTypes(actorTypesData ?? []);
      } catch (error) {
        console.error('Error fetching actor types:', error);
        toast.error('Failed to load actor types.');
      }
    };

    void fetchActorTypes();
  }, []);

  const updateActorData = (
    field: keyof CreateActorRequestDto['actorData'],
    value: string
  ) => {
    setFormData(previous => ({
      ...previous,
      actorData: {
        ...previous.actorData,
        [field]: value,
      },
    }));
  };

  const updateUserData = (
    field: keyof CreateActorRequestDto['userData'],
    value: string
  ) => {
    setFormData(previous => ({
      ...previous,
      userData: {
        ...previous.userData,
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const payload: CreateActorRequestDto = {
      actorData: {
        type: formData.actorData.type!,
        name: formData.actorData.name,
        externalActorCode: formData.actorData.externalActorCode || undefined,
        gln: formData.actorData.gln || undefined,
        countryCode: formData.actorData.countryCode || undefined,
      },
      userData: {
        firstName: formData.userData.firstName,
        lastName: formData.userData.lastName,
        email: formData.userData.email,
        password: formData.userData.password,
      },
    };

    try {
      await signupActor(payload);
      toast.success('Actor account created successfully.');
      router.push('/signin');
    } catch (error) {
      const errorObj = error as AxiosError<ErrorResponse>;
      const messages = extractErrorMessages(errorObj.response?.data);

      if (errorObj.message.includes('412')) {
        toast.error('Actor already exists.');
      } else if (messages.length > 0) {
        messages.forEach(message => {
          toast.error(message);
        });
      } else {
        toast.error('Failed to create actor account.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-primary-50 bg-opacity-20">
      <div className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center px-6 py-8">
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
                  Actor sign up
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Create an actor and the primary user account in one step.
                </Typography>
              </Box>

              <Box component="form" onSubmit={handleSubmit}>
                <Stack spacing={3}>
                  <Box>
                    <Typography
                      variant="overline"
                      sx={{ color: 'text.secondary', fontWeight: 700 }}
                    >
                      Actor information
                    </Typography>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                      <TextField
                        id="actorName"
                        label="Name"
                        size="small"
                        value={formData.actorData.name}
                        onChange={event =>
                          updateActorData('name', event.target.value)
                        }
                        required
                        fullWidth
                      />

                      <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormControl fullWidth size="small" required>
                          <InputLabel id="actorType-label">Type</InputLabel>
                          <Select
                            labelId="actorType-label"
                            id="actorType"
                            value={formData.actorData.type ?? ''}
                            label="Type"
                            onChange={event =>
                              updateActorData('type', event.target.value)
                            }
                          >
                            <MenuItem value="">Select type</MenuItem>
                            {actorTypes.map(type => (
                              <MenuItem key={type} value={type}>
                                {type}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>

                        <TextField
                          id="externalActorCode"
                          label="External actor code"
                          size="small"
                          value={formData.actorData.externalActorCode ?? ''}
                          onChange={event =>
                            updateActorData(
                              'externalActorCode',
                              event.target.value
                            )
                          }
                          fullWidth
                        />
                      </Box>

                      <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextField
                          id="gln"
                          label="GLN"
                          size="small"
                          value={formData.actorData.gln ?? ''}
                          onChange={event =>
                            updateActorData('gln', event.target.value)
                          }
                          fullWidth
                        />
                        <TextField
                          id="countryCode"
                          label="Country code"
                          size="small"
                          value={formData.actorData.countryCode ?? ''}
                          onChange={event =>
                            updateActorData('countryCode', event.target.value)
                          }
                          fullWidth
                        />
                      </Box>
                    </Stack>
                  </Box>

                  <Box>
                    <Typography
                      variant="overline"
                      sx={{ color: 'text.secondary', fontWeight: 700 }}
                    >
                      User information
                    </Typography>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                      <Box className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <TextField
                          id="firstName"
                          label="First name"
                          size="small"
                          value={formData.userData.firstName}
                          onChange={event =>
                            updateUserData('firstName', event.target.value)
                          }
                          required
                          fullWidth
                        />
                        <TextField
                          id="lastName"
                          label="Last name"
                          size="small"
                          value={formData.userData.lastName}
                          onChange={event =>
                            updateUserData('lastName', event.target.value)
                          }
                          required
                          fullWidth
                        />
                      </Box>

                      <TextField
                        id="userEmail"
                        label="User email"
                        type="email"
                        size="small"
                        value={formData.userData.email}
                        onChange={event =>
                          updateUserData('email', event.target.value)
                        }
                        required
                        fullWidth
                      />

                      <TextField
                        id="userPassword"
                        label="Password"
                        type="password"
                        size="small"
                        value={formData.userData.password}
                        onChange={event =>
                          updateUserData('password', event.target.value)
                        }
                        required
                        fullWidth
                      />
                    </Stack>
                  </Box>

                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={isSubmitting}
                    sx={{ py: 1.25 }}
                  >
                    {isSubmitting ? 'Creating account...' : 'Create actor account'}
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
