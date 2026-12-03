export type ChatThemeAnchor = {
  file: string
  text: string
  why: string
}

// Upstream source anchors the chat theme relies on; a rebase that renames one fails the test.
export const CHAT_THEME_ANCHORS = [
  {
    file: 'components/native-chat/NativeChatSurface.tsx',
    text: 'data-native-chat-root="true"',
    why: 'the theme scopes every rule to the chat root'
  },
  {
    file: 'components/native-chat/NativeChatSurface.tsx',
    text: 'data-native-chat-scheme={appearance.colorScheme}',
    why: 'light vs dark palette'
  },
  {
    file: 'components/native-chat/appearance/native-chat-appearance-style.ts',
    text: "'native-chat-appearance ",
    why: 'root class the theme selectors require'
  },
  {
    file: 'components/native-chat/appearance/native-chat-appearance-style.ts',
    text: "import '@/narwhal/native-chat/chat-theme.css'",
    why: "loads the theme after the chat's CSS"
  }
] as const satisfies readonly ChatThemeAnchor[]
