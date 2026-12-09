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
  },
  {
    file: 'components/native-chat/composer/editor/NativeChatComposerField.tsx',
    text: '{...narwhalComposerModeAttrs(draft, sessionOptionsSnapshot)}',
    why: 'the composer card carries the mode tint'
  },
  {
    file: 'components/native-chat/composer/editor/NativeChatComposerField.tsx',
    text: "'native-chat-composer-card'",
    why: 'the tint selectors target the composer card class'
  },
  {
    file: 'components/native-chat/session/options/controls/PermissionChoiceRadioItem.tsx',
    text: 'data-narwhal-permission={value}',
    why: 'menu rows carry their mode'
  },
  {
    file: 'components/native-chat/session/options/controls/NativeChatPermissionModePicker.tsx',
    text: 'text-status-warning',
    why: 'the full access row is recolored through this class'
  },
  {
    file: 'components/native-chat/composer/controls/NativeChatComposerModeChip.tsx',
    text: 'group/mode-chip',
    why: 'the plan chip takes the plan color'
  },
  {
    file: 'components/native-chat/composer/controls/NativeChatComposerToolbar.tsx',
    text: 'data-composer-control={item.id}',
    why: 'the model pill is found through its toolbar slot'
  },
  {
    file: 'components/native-chat/session/options/controls/NativeChatSessionOptionPickerTrigger.tsx',
    text: '<PopoverTrigger asChild>',
    why: 'the model pill selector relies on the popover trigger aria-haspopup'
  },
  {
    file: 'components/native-chat/composer/controls/NativeChatComposerPrimaryButton.tsx',
    text: 'data-narwhal-composer-primary=""',
    why: 'the send button is a squircle'
  },
  {
    file: 'components/native-chat/composer/editor/NativeChatPromptEditor.tsx',
    text: "'data-native-chat-prompt-editor': 'true'",
    why: 'the command chip finds its editor by this attribute'
  },
  {
    file: 'components/native-chat/composer/editor/NativeChatComposerField.tsx',
    text: "data-composer-field={launch ? undefined : ''}",
    why: 'the command chip scopes its editor lookup to its own composer'
  },
  {
    file: 'assets/main.css',
    text: '.dark {',
    why: 'app-wide dark tokens follow the root .dark class'
  }
] as const satisfies readonly ChatThemeAnchor[]
