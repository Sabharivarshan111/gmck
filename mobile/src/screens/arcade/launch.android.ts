import screen from '../../native/NativeOrbitScreen';

export const launchArcade = screen ? () => screen?.openArcade() : undefined;
