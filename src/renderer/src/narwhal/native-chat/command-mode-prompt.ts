import { COMMAND_MODE_PREFIX } from './command-mode-extension'

const RUN_NOTE =
  '(Narwhal command mode: run exactly this with your shell tool and show its output. Nothing else.)'

/**
 * A structured chat has no `!` bash mode, so a command-mode draft asks the agent to run it.
 * The command stays first, as typed, so the sent bubble still reads as `! cmd`.
 */
export function narwhalCommandModePrompt(text: string): string {
  if (!text.startsWith(COMMAND_MODE_PREFIX)) {
    return text
  }
  const command = text.slice(COMMAND_MODE_PREFIX.length).trim()
  return command === '' ? text : `${COMMAND_MODE_PREFIX}${command}\n\n${RUN_NOTE}`
}
