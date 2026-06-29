import { ActionIcon, Group, Paper, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import HeaderMenu from './HeaderMenu';

/**
 * Renders the authenticated application shell with a top menu and collapsible side panels.
 *
 * @param {{ children: JSX.Element }} props - The page content to render inside the shell.
 * @returns {JSX.Element} The authenticated layout.
 */
export default function AuthenticatedLayout({ children }) {
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  const toggleLeftPanel = () => setLeftOpen((prev) => !prev);
  const toggleRightPanel = () => setRightOpen((prev) => !prev);

  return (
    <div className="workspace-shell">
      {/* Top bar with title and header menu */}
      <header className="workspace-topbar">
        <Group justify="space-between" align="center" className="workspace-topbar-inner">
          <Title order={3} className="workspace-title">ReqTrace Workspace</Title>

          <HeaderMenu
            leftOpen={leftOpen}
            rightOpen={rightOpen}
            onToggleLeft={toggleLeftPanel}
            onToggleRight={toggleRightPanel}
          />
        </Group>
      </header>

      <div className="workspace-body">
        {/* Left panel with navigation and recent files */}
        <aside className={`workspace-panel workspace-panel-left ${leftOpen ? 'open' : 'collapsed'}`}>
          <div className="workspace-panel-header">
            {leftOpen ? (
              <ActionIcon variant="subtle" color="gray" onClick={() => setLeftOpen(false)} aria-label="Collapse left panel">{'<<'}</ActionIcon>
            ) : (
              <ActionIcon variant="subtle" color="gray" onClick={() => setLeftOpen(true)} aria-label="Expand left panel">{'>>'}</ActionIcon>
            )}
            {leftOpen && <Text fw={600}>Navigation</Text>}
          </div>
          {leftOpen && (
            <Stack gap="sm" className="workspace-panel-content">
              <Paper className="workspace-card" p="md" withBorder>
                <Text fw={600}>Requirements</Text>
                <Text size="sm" c="dimmed">Traceability backlog</Text>
              </Paper>
              <Paper className="workspace-card" p="md" withBorder>
                <Text fw={600}>Recent files</Text>
                <Text size="sm" c="dimmed">Spec review, roadmap, test matrix</Text>
              </Paper>
            </Stack>
          )}
        </aside>

        <main className="workspace-content">{children}</main>

        {/* Right panel with insights */}
        <aside className={`workspace-panel workspace-panel-right ${rightOpen ? 'open' : 'collapsed'}`}>
          <div className="workspace-panel-header workspace-panel-header-right">
            {rightOpen && <Text fw={600}>Insights</Text>}
            {rightOpen ? (
              <ActionIcon variant="subtle" color="gray" onClick={() => setRightOpen(false)} aria-label="Collapse right panel">&gt;&gt;</ActionIcon>
            ) : (
              <ActionIcon variant="subtle" color="gray" onClick={() => setRightOpen(true)} aria-label="Expand right panel">&lt;&lt;</ActionIcon>
            )}
          </div>
          {rightOpen && (
            <Stack gap="sm" className="workspace-panel-content">
              <Paper className="workspace-card" p="md" withBorder>
                <Text fw={600}>Status</Text>
                <Text size="sm" c="dimmed">4 tasks in progress</Text>
              </Paper>
              <Paper className="workspace-card" p="md" withBorder>
                <Text fw={600}>Activity</Text>
                <Text size="sm" c="dimmed">Recent comments and approvals</Text>
              </Paper>
            </Stack>
          )}
        </aside>
      </div>
    </div>
  );
}
