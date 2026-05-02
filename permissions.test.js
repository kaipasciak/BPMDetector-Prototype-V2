import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import {
  getRecordingPermissionsAsync,
  requestRecordingPermissionsAsync,
} from 'expo-audio';
import App from './App';

jest.mock('expo-audio', () => ({
  getRecordingPermissionsAsync: jest.fn(),
  requestRecordingPermissionsAsync: jest.fn(),
}));

jest.mock('react-native-audio-api', () => ({
  AudioManager: { setAudioSessionOptions: jest.fn() },
  AudioRecorder: jest.fn().mockImplementation(() => ({
    onAudioReady: jest.fn(),
    start: jest.fn(),
    stop: jest.fn(),
  })),
}));

const mockGet = getRecordingPermissionsAsync;
const mockRequest = requestRecordingPermissionsAsync;

describe('Microphone permission gate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the explainer screen when permission is undetermined', async () => {
    mockGet.mockResolvedValue({ granted: false, canAskAgain: true });

    render(<App />);

    expect(
      await screen.findByText('TempoLive needs your microphone'),
    ).toBeTruthy();
    expect(screen.getByText('Continue')).toBeTruthy();
  });

  it('shows the main UI when permission is already granted', async () => {
    mockGet.mockResolvedValue({ granted: true, canAskAgain: false });

    render(<App />);

    expect(await screen.findByText('Monitor')).toBeTruthy();
    expect(mockRequest).not.toHaveBeenCalled();
  });

  it('shows the denied screen when permission is permanently denied', async () => {
    mockGet.mockResolvedValue({ granted: false, canAskAgain: false });

    render(<App />);

    expect(
      await screen.findByText('Microphone access is required'),
    ).toBeTruthy();
    expect(screen.getByText('Open Settings')).toBeTruthy();
  });

  it('transitions to the main UI when the OS prompt is granted', async () => {
    mockGet.mockResolvedValue({ granted: false, canAskAgain: true });
    mockRequest.mockResolvedValue({ granted: true, canAskAgain: false });

    render(<App />);

    fireEvent.press(await screen.findByText('Continue'));

    expect(await screen.findByText('Monitor')).toBeTruthy();
    expect(mockRequest).toHaveBeenCalledTimes(1);
  });

  it('transitions to the denied screen when the OS prompt is declined', async () => {
    mockGet.mockResolvedValue({ granted: false, canAskAgain: true });
    mockRequest.mockResolvedValue({ granted: false, canAskAgain: false });

    render(<App />);

    fireEvent.press(await screen.findByText('Continue'));

    expect(
      await screen.findByText('Microphone access is required'),
    ).toBeTruthy();
  });

  it('opens system settings from the denied screen', async () => {
    const openSettings = jest
      .spyOn(Linking, 'openSettings')
      .mockResolvedValue(undefined);
    mockGet.mockResolvedValue({ granted: false, canAskAgain: false });

    render(<App />);

    fireEvent.press(await screen.findByText('Open Settings'));

    await waitFor(() => expect(openSettings).toHaveBeenCalledTimes(1));

    openSettings.mockRestore();
  });
});
