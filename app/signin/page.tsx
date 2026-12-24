'use client';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import Image from 'next/image';
import { getErrorMessage } from '@/core/helpers/getErrorMessage';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';

const DEFAULT_REDIRECT_PATH = '/';

const resolveRedirectTarget = () => {
  const callbackUrl = new URL(window.location.href).searchParams.get(
    'callbackUrl'
  );

  // Only allow same-site relative paths.
  if (
    callbackUrl == null ||
    !callbackUrl.startsWith('/') ||
    callbackUrl.startsWith('//') ||
    callbackUrl === '/' ||
    callbackUrl.startsWith('/signin')
  ) {
    return DEFAULT_REDIRECT_PATH;
  }

  return callbackUrl;
};

export default function SignIn() {
  const { t } = useTranslation();
  const router = useRouter();
  const { signIn } = useCurrentUser();
  const [data, setData] = useState<{ email: string; password: string }>({
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isSignInInProgress, setIsSignInInProgress] = useState(false);

  const signInUser = async (e: FormEvent) => {
    e.preventDefault();
    if (!data.email.trim() || !data.password) {
      setError(t('auth.credentials_required'));
      return;
    }
    setError(null);
    setIsSignInInProgress(true);

    try {
      await signIn(data.email.trim(), data.password);
      router.push(resolveRedirectTarget());
    } catch (signInError) {
      setError(getErrorMessage(signInError));
      setIsSignInInProgress(false);
    }
  };

  return (
    <section className="bg-primary-50 bg-opacity-20">
      <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
        <a
          href="/"
          className="flex items-center mb-6 text-2xl font-semibold text-gray-900 dark:text-white"
        >
          <Image
            src="/images/logo/NoleMont-Logo-133x90.png"
            alt="logo"
            width={50}
            height={50}
            className="w-16 mr-2 ml-2 pl-2"
          />
          {/* Nolemont */}
        </a>
        <div className="w-full bg-white rounded-lg shadow-sm dark:border md:mt-0 sm:max-w-md xl:p-0 dark:bg-gray-800 dark:border-gray-700">
          <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
            <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
              {t('auth.sign_in')}
            </h1>
            <form
              className="space-y-4 md:space-y-6"
              onSubmit={signInUser}
              noValidate
            >
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800"
                >
                  {error}
                </p>
              )}
              <div>
                <label
                  htmlFor="email"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  {t('auth.email')}
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  autoComplete="username"
                  value={data.email}
                  onChange={e => {
                    setData({ ...data, email: e.target.value });
                  }}
                  className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  placeholder="admin@nolemont.rs"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="password"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  {t('auth.password')}
                </label>
                <input
                  type="password"
                  name="password"
                  id="password"
                  autoComplete="current-password"
                  value={data.password}
                  onChange={e => {
                    setData({ ...data, password: e.target.value });
                  }}
                  placeholder="••••••••"
                  className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isSignInInProgress}
                className="w-full text-white bg-primary-600 hover:bg-primary-700 focus:ring-4 focus:outline-hidden focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
              >
                {isSignInInProgress ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-solid border-white border-t-transparent"></span>
                    {t('auth.signing_in')}
                  </span>
                ) : (
                  t('auth.submit')
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
