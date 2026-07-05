import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter } from 'react-router-dom';
import WorkspacePage from './Workspace';

describe('WorkspacePage', () => {
  it('renders a canvas with guidelines that can be toggled from the view menu', async () => {
    const user = userEvent.setup();

    render(
      <MantineProvider>
        <MemoryRouter>
          <WorkspacePage />
        </MemoryRouter>
      </MantineProvider>
    );

    expect(screen.getByText('Shapes')).toBeInTheDocument();
    expect(screen.getByTestId('workspace-canvas')).toBeInTheDocument();
    expect(screen.getByTestId('workspace-guidelines')).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: /view/i }));
    await user.click(screen.getByRole('button', { name: /hide guidelines/i }));

    expect(screen.queryByTestId('workspace-guidelines')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /show guidelines/i })).toBeInTheDocument();
  });

  it('deletes the selected shape when the delete key is pressed', async () => {
    const user = userEvent.setup();

    render(
      <MantineProvider>
        <MemoryRouter>
          <WorkspacePage />
        </MemoryRouter>
      </MantineProvider>
    );

    await user.click(screen.getByRole('button', { name: /rectangle/i }));

    expect(screen.getAllByTestId('workspace-canvas-item')).toHaveLength(1);

    await user.keyboard('{Delete}');

    expect(screen.queryByTestId('workspace-canvas-item')).not.toBeInTheDocument();
  });

  it('resets a selected shape to its default properties without changing its position', async () => {
    const user = userEvent.setup();

    render(
      <MantineProvider>
        <MemoryRouter>
          <WorkspacePage />
        </MemoryRouter>
      </MantineProvider>
    );

    await user.click(screen.getByRole('button', { name: /rectangle/i }));

    const widthInput = screen.getByLabelText(/width/i);
    await user.clear(widthInput);
    await user.type(widthInput, '280');

    await user.click(screen.getByRole('button', { name: /reset to default/i }));

    expect(widthInput).toHaveValue(160);
    expect(screen.getByLabelText(/x/i)).toHaveValue(24);
  });

  it('does not delete a shape when the properties panel is focused', async () => {
    const user = userEvent.setup();

    render(
      <MantineProvider>
        <MemoryRouter>
          <WorkspacePage />
        </MemoryRouter>
      </MantineProvider>
    );

    await user.click(screen.getByRole('button', { name: /rectangle/i }));
    await user.click(screen.getByLabelText(/width/i));
    await user.keyboard('{Backspace}');

    expect(screen.getAllByTestId('workspace-canvas-item')).toHaveLength(1);
  });
});
