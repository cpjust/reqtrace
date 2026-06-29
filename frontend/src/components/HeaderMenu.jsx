import * as Menubar from '@radix-ui/react-menubar';
import { useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';

/**
 * Renders the authenticated workspace header menu.
 *
 * @param {{ leftOpen: boolean, rightOpen: boolean, onToggleLeft: () => void, onToggleRight: () => void }} props - Menu state and action handlers.
 * @returns {JSX.Element} The header menu.
 */
export default function HeaderMenu({ leftOpen, rightOpen, onToggleLeft, onToggleRight }) {
  const navigate = useNavigate();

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

      <Menubar.MenubarMenu>
        <Menubar.MenubarTrigger className="workspace-menubar-trigger">View</Menubar.MenubarTrigger>
        <Menubar.MenubarPortal>
          <Menubar.MenubarContent className="workspace-menubar-content" align="start" sideOffset={10}>
            <Menubar.MenubarItem className="workspace-menubar-item" onSelect={onToggleLeft}>
              {leftOpen ? 'Hide Left Panel' : 'Show Left Panel'}
            </Menubar.MenubarItem>
            <Menubar.MenubarItem className="workspace-menubar-item" onSelect={onToggleRight}>
              {rightOpen ? 'Hide Right Panel' : 'Show Right Panel'}
            </Menubar.MenubarItem>
          </Menubar.MenubarContent>
        </Menubar.MenubarPortal>
      </Menubar.MenubarMenu>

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
