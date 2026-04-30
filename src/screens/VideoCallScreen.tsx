import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  Pressable,
} from 'react-native';

import {
  IRtcEngine,
  createAgoraRtcEngine,
  RtcSurfaceView,
  ChannelProfileType,
  ClientRoleType,
} from 'react-native-agora';

import { SafeAreaView } from 'react-native-safe-area-context';
import { APP_ID, CHANNEL_NAME, TOKEN } from '../constants/agoraConfig';

const VideoCallScreen: React.FC = () => {
  const engineRef = useRef<IRtcEngine | null>(null);

  const [joined, setJoined] = useState(false);
  const [remoteUid, setRemoteUid] = useState<number | null>(null);

  // 🔐 Permission
  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.CAMERA,
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      ]);
    }
  };

  useEffect(() => {
    setupAgora();

    return () => {
      cleanup();
    };
  }, []);

  // ⚙️ Setup Engine
  const setupAgora = async () => {
    await requestPermissions();

    const engine = createAgoraRtcEngine();

    engine.initialize({
      appId: APP_ID,
    });

    engine.enableVideo();

    engine.setChannelProfile(ChannelProfileType.ChannelProfileCommunication);

    engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);

    // 🎧 Events
    engine.registerEventHandler({
      onUserJoined: (_connection, uid) => {
        setRemoteUid(uid);
      },
      onUserOffline: () => {
        setRemoteUid(null);
      },
    });

    engine.startPreview();

    engineRef.current = engine;
  };

  // ▶️ Start Call
  const startCall = async () => {
    const engine = engineRef.current;
    if (!engine) return;

    await engine.joinChannel(TOKEN ?? '', CHANNEL_NAME, 0, {});

    setJoined(true);
  };

  // ❌ End Call
  const endCall = async () => {
    const engine = engineRef.current;
    if (!engine) return;

    await engine.leaveChannel();

    setJoined(false);
    setRemoteUid(null);
  };

  // 🧹 Cleanup
  const cleanup = async () => {
    const engine = engineRef.current;
    if (engine) {
      engine.release();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Agora Video Call</Text>

      {/* 🎥 Video Area */}
      <View style={styles.videoWrapper}>
        {joined && <RtcSurfaceView style={styles.video} canvas={{ uid: 0 }} />}

        {remoteUid !== null && (
          <RtcSurfaceView
            style={styles.remoteVideo}
            canvas={{ uid: remoteUid }}
          />
        )}
      </View>

      {/* 🎛️ Controls */}
      <View style={styles.buttonContainer}>
        {!joined ? (
          <Pressable
            onPress={startCall}
            android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
            style={({ pressed }) => [
              styles.startBtn,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.btnText}>Start Call</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={endCall}
            android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
            style={({ pressed }) => [styles.endBtn, pressed && styles.pressed]}
          >
            <Text style={styles.btnText}>End Call</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
};

export default VideoCallScreen;

// 🎨 Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  title: {
    color: '#fff',
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },

  videoWrapper: {
    flex: 1,
  },

  video: {
    flex: 1,
  },

  remoteVideo: {
    position: 'absolute',
    width: 120,
    height: 160,
    top: 20,
    right: 20,
    borderRadius: 10,
    overflow: 'hidden',
  },

  buttonContainer: {
    padding: 20,
  },

  startBtn: {
    backgroundColor: 'green',
    padding: 15,
    alignItems: 'center',
    borderRadius: 10,
  },

  endBtn: {
    backgroundColor: 'red',
    padding: 15,
    alignItems: 'center',
    borderRadius: 10,
  },

  pressed: {
    opacity: 0.6,
    transform: [{ scale: 0.96 }],
  },

  btnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
