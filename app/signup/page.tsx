'use client';

import Image from 'next/image';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <section className="bg-primary-50 bg-opacity-20">
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 py-8">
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

        <div className="w-full rounded-lg bg-white shadow-sm dark:border dark:border-gray-700 dark:bg-gray-800">
          <div className="space-y-6 p-6 sm:p-8">
            <div className="space-y-2 text-center">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                Sign up
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Choose which type of account you want to create.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Link
                href="/signup/user"
                className="rounded-lg bg-primary-600 px-5 py-3 text-center text-sm font-medium text-white transition hover:bg-primary-700"
              >
                User
              </Link>
              <Link
                href="/signup/actor"
                className="rounded-lg border border-primary-600 px-5 py-3 text-center text-sm font-medium text-primary-600 transition hover:bg-primary-50"
              >
                Actor
              </Link>
            </div>

            <Link
              href="/signin"
              className="block text-center text-sm font-medium text-primary-600 hover:underline dark:text-primary-500"
            >
              Back to signin
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
