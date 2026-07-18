import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder, TextChannel } from "discord.js";
import { ensureRoles, ensureChannels, findChannelByKey } from "../utils/setupGuild";
import { postVerifyPanel } from "../panels/verifyPanel";
import { postTicketPanel } from "../panels/ticketPanel";

export const data = new SlashCommandBuilder()
  .setName("setup-server")
  .setDescription("StudyHub 서버 역할/채널/패널을 자동으로 세팅합니다 (관리자 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  await interaction.reply({ content: "⏳ 서버 세팅을 시작할게요 (역할 → 채널 → 패널 순서, 몇 분 걸릴 수 있어요)...", ephemeral: true });

  const roles = await ensureRoles(guild);
  await ensureChannels(guild, roles);

  const verifyChannel = findChannelByKey(guild, "verify") as TextChannel | null;
  if (verifyChannel) await postVerifyPanel(verifyChannel);

  const ticketChannel = findChannelByKey(guild, "ticket-panel") as TextChannel | null;
  if (ticketChannel) await postTicketPanel(ticketChannel);

  await interaction.followUp({
    content: "✅ 세팅 완료! 역할, 채널, 인증 패널, 티켓 패널이 모두 생성됐어요.",
    ephemeral: true,
  });
}
