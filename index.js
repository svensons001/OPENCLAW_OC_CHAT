import { defineChannelPluginEntry } from 'openclaw/plugin-sdk/channel-core';
import { ocChatChannel } from './src/channel.js';

export default defineChannelPluginEntry({
  id: 'oc-chat',
  name: 'OC_CHAT',
  description: 'Private E2E OC_CHAT channel through the opaque relay.',
  plugin: ocChatChannel,
});
