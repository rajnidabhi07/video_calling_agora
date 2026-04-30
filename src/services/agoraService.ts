import {
  createAgoraRtcEngine,
  IRtcEngine,
  ChannelProfileType,
  ClientRoleType,
} from 'react-native-agora';

export const createAgoraEngine = async (appId: string): Promise<IRtcEngine> => {
  const engine = createAgoraRtcEngine();

  engine.initialize({
    appId: appId,
  });

  engine.enableVideo();

  engine.setChannelProfile(ChannelProfileType.ChannelProfileCommunication);
  engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);

  return engine;
};
