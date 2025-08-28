import { useEffect } from 'react';

export default function AuthCallback() {
  useEffect(() => {
    // Server handles the code exchange and redirects back to '/'
    window.location.replace('/');
  }, []);
  return <div className="p-6">Completing sign-in…</div>;
}

