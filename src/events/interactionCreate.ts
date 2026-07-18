import { Interaction } from "discord.js";
import { VERIFY_BUTTON_ID } from "../panels/verifyPanel";
import { TICKET_BUTTON_PREFIX, TICKET_CLOSE_BUTTON_ID } from "../panels/ticketPanel";
import { handleVerifyButton } from "../handlers/verifyHandler";
import { handleTicketOpen, handleTicketClose } from "../handlers/ticketHandler";
import * as setupCommand from "../commands/setup";
import * as announceCommand from "../commands/announce";
import * as warnCommand from "../commands/warn";
import * as warningsCommand from "../commands/warnings";
import * as kickCommand from "../commands/kick";
import * as banCommand from "../commands/ban";
import * as automodCommand from "../commands/automod";
import * as timeoutCommand from "../commands/timeout";
import * as serverCopyCommand from "../commands/serverCopy";
import * as serverTemplateCommand from "../commands/serverTemplate";

const COMMANDS = {
  "setup-server": setupCommand,
  announce: announceCommand,
  warn: warnCommand,
  warnings: warningsCommand,
  kick: kickCommand,
  ban: banCommand,
  automod: automodCommand,
  timeout: timeoutCommand,
  "server-copy": serverCopyCommand,
  "server-template": serverTemplateCommand,
} as const;

export async function onInteractionCreate(interaction: Interaction) {
  try {
    if (interaction.isChatInputCommand()) {
      const command = COMMANDS[interaction.commandName as keyof typeof COMMANDS];
      if (command) {
        await command.execute(interaction);
      }
      return;
    }

    if (interaction.isButton()) {
      if (interaction.customId === VERIFY_BUTTON_ID) {
        await handleVerifyButton(interaction);
      } else if (interaction.customId.startsWith(TICKET_BUTTON_PREFIX)) {
        await handleTicketOpen(interaction);
      } else if (interaction.customId === TICKET_CLOSE_BUTTON_ID) {
        await handleTicketClose(interaction);
      }
    }
  } catch (err) {
    console.error("interaction 처리 중 오류:", err);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction
        .reply({ content: "⚠️ 처리 중 오류가 발생했어요. 관리자에게 문의해주세요.", ephemeral: true })
        .catch(() => {});
    }
  }
}
