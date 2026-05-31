'use client';

import { useRouter, usePathname } from 'next/navigation';
import '../styles/homepage/header.scss';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <header className='civitasHeader'>
      <div className='headerInner'>

        <div className='brand' onClick={() => router.push('/')}>
          Civitas
        </div>

        <nav className='nav'>
          <button
            className={pathname === '/' ? 'active' : ''}
            onClick={() => router.push('/discover')}
          >
            Discover
          </button>

          <button
            className={pathname === '/search' ? 'active' : ''}
            onClick={() => router.push('/search')}
          >
            Search
          </button>
        </nav>

      </div>
    </header>
  );
}