'use client';
import { signIn, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import Image from 'next/image';
import { useCurrentUser } from '@/components/auth/CurrentUserProvider';

export default function SignIn() {
  const router = useRouter();
  const { status } = useSession();
  const { currentUser, isSessionLoading, isCurrentUserLoading, isAuthReady } =
    useCurrentUser();
  const [data, setData] = useState<{ username: string; password: string }>({
    username: '',
    password: '',
  });
  const [isSubmittingSignIn, setIsSubmittingSignIn] = useState(false);
  const [postLoginRedirect, setPostLoginRedirect] = useState<string | null>(
    null
  );
  const isSignInInProgress =
    isSubmittingSignIn || isSessionLoading || isCurrentUserLoading;

  const resolveRedirectTarget = () => {
    const urlObject = new URL(window.location.href);
    const callbackUrl = urlObject.searchParams.get('callbackUrl');

    if (
      callbackUrl == null ||
      callbackUrl === '/' ||
      callbackUrl.includes('/users')
    ) {
      return '/nolemont';
    }

    return callbackUrl;
  };

  useEffect(() => {
    if (status !== 'authenticated') return;
    if (!isAuthReady || !currentUser || !postLoginRedirect) return;

    router.push(postLoginRedirect);
  }, [status, isAuthReady, currentUser, postLoginRedirect, router]);

  useEffect(() => {
    if (status === 'unauthenticated' && postLoginRedirect) {
      setIsSubmittingSignIn(false);
      setPostLoginRedirect(null);
    }
  }, [status, postLoginRedirect]);

  const signInUser = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmittingSignIn(true);

    const signInResult = await signIn('credentials', {
      ...data,
      redirect: false,
    });

    const redirectTarget = resolveRedirectTarget();

    if (signInResult?.error == null) {
      setPostLoginRedirect(redirectTarget);
    } else {
      setIsSubmittingSignIn(false);
      setPostLoginRedirect(null);
      router.push('/signin');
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
              Sign in
            </h1>
            <form className="space-y-4 md:space-y-6" onSubmit={signInUser}>
              <div>
                <label
                  htmlFor="username"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Username
                </label>
                <input
                  type="text"
                  name="username"
                  id="username"
                  value={data.username}
                  onChange={e => {
                    setData({ ...data, username: e.target.value });
                  }}
                  className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                  placeholder="admin"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="password"
                  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white"
                >
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  id="password"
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
                    Signing in...
                  </span>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
