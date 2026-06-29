import { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import AuthenticatedLayout from '../../components/AuthenticatedLayout';
import { getStoredUser } from '../../utils/auth';

/**
 * Renders the protected profile view for the authenticated user.
 *
 * @returns {JSX.Element} The profile page view.
 */
export default function ProfilePage() {
  const user = useMemo(() => getStoredUser(), []);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AuthenticatedLayout>
      <article className="auth-card profile-card">
        <header>
          <h1>User Profile</h1>
          <p>Secure account details</p>
        </header>

        <section className="profile-details">
          <p><strong>Username:</strong> {user.username}</p>
          <p><strong>Display name:</strong> {user.displayName}</p>
          <p><strong>Role:</strong> Administrator</p>
        </section>

      </article>
    </AuthenticatedLayout>
  );
}
