import AuthenticatedLayout from '../../components/AuthenticatedLayout';

/**
 * Renders the workspace dashboard page for authenticated users.
 *
 * @returns {JSX.Element} The workspace page view.
 */
export default function WorkspacePage() {
  return (
    <AuthenticatedLayout>
      <section className="workspace-dashboard-card auth-card">
        <header>
          <h1>Workspace Dashboard</h1>
          <p>Manage requirements, reviews, and collaboration from one place.</p>
        </header>
        <p>Use the menu bar at the top to open workspace actions, switch panel visibility, or visit your profile.</p>
      </section>
    </AuthenticatedLayout>
  );
}
