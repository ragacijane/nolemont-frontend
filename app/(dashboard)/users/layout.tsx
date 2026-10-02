import { ReactNode } from 'react';
import { redirect } from 'next/navigation';

export default function UsersLayout({
  children: _children,
}: {
  children: ReactNode;
}) {
  redirect('/nolemont');
}
