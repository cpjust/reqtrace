import * as Menubar from '@radix-ui/react-menubar';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';

/**
 * Renders the authenticated workspace header menu.
 *
 * @param {{ leftOpen: boolean, rightOpen: boolean, showGuidelines: boolean, onToggleLeft: () => void, onToggleRight: () => void, onToggleGuidelines: () => void }} props - Menu state and action handlers.
 * @returns {JSX.Element} The header menu.
 */
export default function HeaderMenu({ leftOpen, rightOpen, showGuidelines, onToggleLeft, onToggleRight, onToggleGuidelines }) {
  const navigate = useNavigate();
  const [viewOpen, setViewOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Menubar.Menubar className="workspace-menubar">
      <Menubar.MenubarMenu>
        <Menubar.MenubarTrigger className="workspace-menubar-trigger">File</Menubar.MenubarTrigger>
        <Menubar.MenubarPortal>
          <Menubar.MenubarContent className="workspace-menubar-content" align="start" sideOffset={10}>
            <Menubar.MenubarItem className="workspace-menubar-item">New Workspace</Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">Open Workspace</Menubar.MenubarItem>
            <Menubar.MenubarSeparator className="workspace-menubar-separator" />
            <Menubar.MenubarItem className="workspace-menubar-item">Save</Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">Save As</Menubar.MenubarItem>
            <Menubar.MenubarSeparator className="workspace-menubar-separator" />
            <Menubar.MenubarItem className="workspace-menubar-item">Close Workspace</Menubar.MenubarItem>
          </Menubar.MenubarContent>
        </Menubar.MenubarPortal>
      </Menubar.MenubarMenu>

      <Menubar.MenubarMenu>
        <Menubar.MenubarTrigger className="workspace-menubar-trigger">Edit</Menubar.MenubarTrigger>
        <Menubar.MenubarPortal>
          <Menubar.MenubarContent className="workspace-menubar-content" align="start" sideOffset={10}>
            <Menubar.MenubarItem className="workspace-menubar-item">Undo</Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">Redo</Menubar.MenubarItem>
            <Menubar.MenubarSeparator className="workspace-menubar-separator" />
            <Menubar.MenubarItem className="workspace-menubar-item">Cut</Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">Copy</Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">Paste</Menubar.MenubarItem>
            <Menubar.MenubarSeparator className="workspace-menubar-separator" />
            <Menubar.MenubarItem className="workspace-menubar-item">Find</Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">Settings</Menubar.MenubarItem>
          </Menubar.MenubarContent>
        </Menubar.MenubarPortal>
      </Menubar.MenubarMenu>

      <div className="workspace-menubar-group">
        <button
          type="button"
          className="workspace-menubar-trigger"
          aria-haspopup="menu"
          aria-expanded={viewOpen}
          role="menuitem"
          onClick={() => setViewOpen((prev) => !prev)}
        >
          View
        </button>
        {viewOpen && (
          <div className="workspace-menubar-content workspace-view-menu" role="menu">
            <button
              type="button"
              className="workspace-menubar-item"
              onClick={() => {
                onToggleLeft();
              }}
            >
              {leftOpen ? 'Hide Left Panel' : 'Show Left Panel'}
            </button>
            <button
              type="button"
              className="workspace-menubar-item"
              onClick={() => {
                onToggleRight();
              }}
            >
              {rightOpen ? 'Hide Right Panel' : 'Show Right Panel'}
            </button>
            <div className="workspace-menubar-separator" />
            <button
              type="button"
              className="workspace-menubar-item"
              onClick={() => {
                onToggleGuidelines();
              }}
            >
              {showGuidelines ? 'Hide guidelines' : 'Show guidelines'}
            </button>
          </div>
        )}
      </div>

      <Menubar.MenubarMenu>
        <Menubar.MenubarTrigger className="workspace-menubar-trigger">Help</Menubar.MenubarTrigger>
        <Menubar.MenubarPortal>
          <Menubar.MenubarContent className="workspace-menubar-content" align="start" sideOffset={10}>
            <Menubar.MenubarItem className="workspace-menubar-item">Documentation</Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">About</Menubar.MenubarItem>
          </Menubar.MenubarContent>
        </Menubar.MenubarPortal>
      </Menubar.MenubarMenu>

      <Menubar.MenubarMenu>
        <Menubar.MenubarTrigger className="workspace-menubar-trigger">User</Menubar.MenubarTrigger>
        <Menubar.MenubarPortal>
          <Menubar.MenubarContent className="workspace-menubar-content" align="start" sideOffset={10}>
            <Menubar.MenubarItem className="workspace-menubar-item" onSelect={() => navigate('/profile')}>
              Profile
            </Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item">Change Password</Menubar.MenubarItem>
            <Menubar.MenubarSeparator className="workspace-menubar-separator" />
            <Menubar.MenubarItem className="workspace-menubar-item" onSelect={handleLogout}>
              Logout
            </Menubar.MenubarItem>
          </Menubar.MenubarContent>
        </Menubar.MenubarPortal>
      </Menubar.MenubarMenu>
    </Menubar.Menubar>
  );
}
