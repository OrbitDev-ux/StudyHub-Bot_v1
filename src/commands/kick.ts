import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextChannel,
} from "discord.js";
import { findChannelByKey } from "../utils/setupGuild";

export const data = new SlashCommandBuilder()
  .setName("kick")
  .setDescription("유저를 서버에서 강퇴합니다 (모더레이터 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
  .addUserOption((option) =>
    option.setName("유저").setDescription("강퇴할 유저").setRequired(true)
  )
  .addStringOption((option) =>
    option.setName("사유").setDescription("강퇴 사유").setRequired(false)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const target = interaction.options.getUser("유저", true);
  const reason = interaction.options.getString("사유") ?? "사유 없음";

  const member = await guild.members.fetch(target.id).catch(() => null);
  if (!member) {
    await interaction.reply({ content: "⚠️ 서버에서 해당 유저를 찾을 수 없어요.", ephemeral: true });
    return;
  }
  if (!member.kickable) {
    await interaction.reply({
      content: "⚠️ 이 유저는 강퇴할 수 없어요 (권한/역할 순서를 확인해주세요).",
      ephemeral: true,
    });
    return;
  }

  await member.kick(`${reason} (집행: ${interaction.user.tag})`);

  const embed = new EmbedBuilder()
    .setTitle("👢 강퇴")
    .setColor(0xe74c3c)
    .addFields(
      { name: "대상", value: `${target.tag} (${target.id})`, inline: false },
      { name: "사유", value: reason, inline: false },
      { name: "집행자", value: interaction.user.tag, inline: true }
    )
    .setTimestamp();

  const logChannel = findChannelByKey(guild, "mod-log") as TextChannel | null;
  if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});

  await interaction.reply({ content: `✅ ${target.tag} 님을 강퇴했어요.`, ephemeral: true });
}
