import { render, screen, userEvent, within } from '@test-utils';
import { CameraStateUtil } from '../../hooks/useCamera';
import CameraDialog from './CameraDialog';

// jsdom has no camera: the hook is replaced by one that is ready and hands back a file per shot.
const { cameraState } = vi.hoisted(() => ({ cameraState: { current: 'ready' } }));

vi.mock('../../hooks/useCamera', async (importOriginal) => {
  const actual = await importOriginal<object>();

  return {
    ...actual,
    useCamera: () => ({
      videoRef: { current: null },
      state: cameraState.current,
      capture: () => Promise.resolve(new File(['jpeg'], 'camera.jpg', { type: 'image/jpeg' })),
    }),
  };
});

const PREVIEW_URL = 'blob:camera-shot';

beforeEach(() => {
  cameraState.current = CameraStateUtil.READY;
  // jsdom has no object URLs; the shot's preview makes one.
  Object.assign(URL, { createObjectURL: vi.fn(() => PREVIEW_URL), revokeObjectURL: vi.fn() });
});

function renderDialog(remaining = 10) {
  const onUse = vi.fn();
  const onOpenChange = vi.fn();

  render(<CameraDialog isOpen remaining={remaining} onUse={onUse} onOpenChange={onOpenChange} />);

  return { onUse, onOpenChange };
}

it('adds a kept shot and stays open for the next one', async () => {
  const { onUse } = renderDialog();
  const dialog = await screen.findByRole('dialog', { name: 'Take images' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Take image' }));
  expect(within(dialog).getByRole('img', { name: 'The image just taken' })).toBeVisible();
  await userEvent.click(within(dialog).getByRole('button', { name: 'Use image' }));

  expect(onUse).toHaveBeenCalledWith(expect.objectContaining({ name: 'camera.jpg' }));
  expect(within(dialog).getByRole('status')).toHaveTextContent('1 image added');
  expect(within(dialog).getByRole('button', { name: 'Take image' })).toBeEnabled();
});

it('drops the shot without adding it when Retake is pressed', async () => {
  const { onUse } = renderDialog();
  const dialog = await screen.findByRole('dialog', { name: 'Take images' });

  await userEvent.click(within(dialog).getByRole('button', { name: 'Take image' }));
  await userEvent.click(within(dialog).getByRole('button', { name: 'Retake' }));

  expect(onUse).not.toHaveBeenCalled();
  expect(within(dialog).queryByRole('img', { name: 'The image just taken' })).not.toBeInTheDocument();
});

it('closes when Done is pressed', async () => {
  const { onOpenChange } = renderDialog();

  await userEvent.click(await screen.findByRole('button', { name: 'Done' }));

  expect(onOpenChange).toHaveBeenCalledWith(false);
});

it('refuses another shot and says why when the batch is full', async () => {
  renderDialog(0);
  const dialog = await screen.findByRole('dialog', { name: 'Take images' });

  expect(within(dialog).getByRole('button', { name: 'Take image' })).toBeDisabled();
  expect(within(dialog).getByRole('status')).toHaveTextContent(/most images at once/);
});

it('says how to allow the camera when access was refused', async () => {
  cameraState.current = CameraStateUtil.DENIED;
  renderDialog();

  expect(await screen.findByText(/Camera access was refused/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Take image' })).toBeDisabled();
});
