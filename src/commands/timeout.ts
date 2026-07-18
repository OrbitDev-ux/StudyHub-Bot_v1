import {
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextChannel,
} from "discord.js";
import { findChannelByKey } from "../utils/setupGuild";

const MAX_TIMEOUT_MINUTES = 40320; // Discord 최대 타임아웃 한도: 28일

export const data = new SlashCommandBuilder()
  .setName("timeout")
  .setDescription("유저를 타임아웃(뮤트)합니다 (모더레이터 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addSubcommand((sub) =>
    sub
      .setName("set")
      .setDescription("유저를 지정 시간 동안 타임아웃합니다")
      .addUserOption((option) =>
        option.setName("유저").setDescription("타임아웃할 유저").setRequired(true)
      )
      .addIntegerOption((option) =>
        option
          .setName("시간")
          .setDescription("타임아웃 시간 (분 단위, 최대 40320분 = 28일)")
          .setMinValue(1)
          .setMaxValue(MAX_TIMEOUT_MINUTES)
          .setRequired(true)
      )
      .addStringOption((option) =>
        option.setName("사유").setDescription("타임아웃 사유").setRequired(false)
      )
  )
  .addSubcommand((sub) =>
    sub
      .setName("remove")
      .setDescription("유저의 타임아웃을 해제합니다")
      .addUserOption((option) =>
        option.setName("유저").setDescription("해제할 유저").setRequired(true)
      )
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const sub = interaction.options.getSubcommand();
  const target = interaction.options.getUser("유저", true);
  const member = await guild.members.fetch(target.id).catch(() => null);
  if (!member) {
    await interaction.reply({ content: "⚠️ 서버에서 해당 유저를 찾을 수 없어요.", ephemeral: true });
    return;
  }

  const logChannel = findChannelByKey(guild, "mod-log") as TextChannel | null;

  if (sub === "remove") {
    await member.timeout(null, `타임아웃 해제 (집행: ${interaction.user.tag})`);
    if (logChannel) {
      await logChannel
        .send({ content: `⏱️ <@${interaction.user.id}> 님이 ${target.tag} 님의 타임아웃을 해제했어요.` })
        .catch(() => {});
    }
    await interaction.reply({ content: `✅ ${target.tag} 님의 타임아웃을 해제했어요.`, ephemeral: true });
    return;
  }

  const minutes = interaction.options.getInteger("시간", true);
  const reason = interaction.options.getString("사유") ?? "사유 없음";

  if (!member.moderatable) {
    await interaction.reply({
      content: "⚠️ 이 유저는 타임아웃할 수 없어요 (권한/역할 순서를 확인해주세요).",
      ephemeral: true,
    });
    return;
  }

  await member.timeout(minutes * 60 * 1000, `${reason} (집행: ${interaction.user.tag})`);

  const embed = new EmbedBuilder()
    .setTitle("⏱️ 타임아웃")
    .setColor(0x9b59b6)
    .addFields(
      { name: "대상", value: `${target.tag} (${target.id})`, inline: false },
      { name: "시간", value: `${minutes}분`, inline: true },
      { name: "사유", value: reason, inline: true },
      { name: "집행자", value: interaction.user.tag, inline: true }
    )
    .setTimestamp();

  if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});

  await interaction.reply({
    content: `✅ ${target.tag} 님을 ${minutes}분 동안 타임아웃했어요.`,
    ephemeral: true,
  });
}
