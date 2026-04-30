import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import VideoCallScreen from './src/screens/VideoCallScreen';

const App = () => {
  return (
    <SafeAreaProvider>
      <VideoCallScreen />
    </SafeAreaProvider>
  );
};

export default App;
