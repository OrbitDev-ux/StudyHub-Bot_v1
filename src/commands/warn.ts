import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextChannel,
} from "discord.js";
import { addWarning } from "../utils/warnings";
import { findChannelByKey } from "../utils/setupGuild";

export const data = new SlashCommandBuilder()
  .setName("warn")
  .setDescription("유저에게 경고를 부여합니다 (모더레이터 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addUserOption((option) =>
    option.setName("유저").setDescription("경고를 줄 유저").setRequired(true)
  )
  .addStringOption((option) =>
    option.setName("사유").setDescription("경고 사유").setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const target = interaction.options.getUser("유저", true);
  const reason = interaction.options.getString("사유", true);

  const warnings = addWarning(guild.id, target.id, {
    reason,
    moderatorId: interaction.user.id,
    timestamp: Date.now(),
  });

  const embed = new EmbedBuilder()
    .setTitle("⚠️ 경고 부여")
    .setColor(0xf39c12)
    .addFields(
      { name: "대상", value: `${target.tag} (${target.id})`, inline: false },
      { name: "사유", value: reason, inline: false },
      { name: "집행자", value: interaction.user.tag, inline: true },
      { name: "누적 경고", value: `${warnings.length}회`, inline: true }
    )
    .setTimestamp();

  const logChannel = findChannelByKey(guild, "mod-log") as TextChannel | null;
  if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});

  await interaction.reply({
    content: `✅ ${target} 님에게 경고를 부여했어요. (누적 ${warnings.length}회)`,
    ephemeral: true,
  });
}
