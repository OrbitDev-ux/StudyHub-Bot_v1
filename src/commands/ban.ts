import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextChannel,
} from "discord.js";
import { findChannelByKey } from "../utils/setupGuild";

export const data = new SlashCommandBuilder()
  .setName("ban")
  .setDescription("유저를 서버에서 밴합니다 (모더레이터 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
  .addUserOption((option) =>
    option.setName("유저").setDescription("밴할 유저").setRequired(true)
  )
  .addStringOption((option) =>
    option.setName("사유").setDescription("밴 사유").setRequired(false)
  )
  .addIntegerOption((option) =>
    option
      .setName("메시지삭제일수")
      .setDescription("최근 며칠간의 메시지를 함께 삭제할지 (0~7, 기본값 0)")
      .setMinValue(0)
      .setMaxValue(7)
      .setRequired(false)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const target = interaction.options.getUser("유저", true);
  const reason = interaction.options.getString("사유") ?? "사유 없음";
  const deleteDays = interaction.options.getInteger("메시지삭제일수") ?? 0;

  const member = await guild.members.fetch(target.id).catch(() => null);
  if (member && !member.bannable) {
    await interaction.reply({
      content: "⚠️ 이 유저는 밴할 수 없어요 (권한/역할 순서를 확인해주세요).",
      ephemeral: true,
    });
    return;
  }

  await guild.members.ban(target.id, {
    reason: `${reason} (집행: ${interaction.user.tag})`,
    deleteMessageSeconds: deleteDays * 24 * 60 * 60,
  });

  const embed = new EmbedBuilder()
    .setTitle("🔨 밴")
    .setColor(0x992d22)
    .addFields(
      { name: "대상", value: `${target.tag} (${target.id})`, inline: false },
      { name: "사유", value: reason, inline: false },
      { name: "집행자", value: interaction.user.tag, inline: true }
    )
    .setTimestamp();

  const logChannel = findChannelByKey(guild, "mod-log") as TextChannel | null;
  if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});

  await interaction.reply({ content: `✅ ${target.tag} 님을 밴했어요.`, ephemeral: true });
}
