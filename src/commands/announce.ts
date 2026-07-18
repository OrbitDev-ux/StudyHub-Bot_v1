import {
  ChannelType,
  ChatInputCommandInteraction,
  EmbedBuilder,
  PermissionFlagsBits,
  SlashCommandBuilder,
  TextChannel,
} from "discord.js";
import { findChannelByKey } from "../utils/setupGuild";

export const data = new SlashCommandBuilder()
  .setName("announce")
  .setDescription("서버에 공지사항을 게시합니다 (관리자 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((option) =>
    option.setName("제목").setDescription("공지 제목").setRequired(true)
  )
  .addStringOption((option) =>
    option.setName("내용").setDescription("공지 내용").setRequired(true)
  )
  .addChannelOption((option) =>
    option
      .setName("채널")
      .setDescription("게시할 채널 (기본값: #📌│공지사항)")
      .addChannelTypes(ChannelType.GuildText)
      .setRequired(false)
  )
  .addBooleanOption((option) =>
    option
      .setName("전체알림")
      .setDescription("@everyone 알림을 함께 보낼지 여부 (기본값: false)")
      .setRequired(false)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const title = interaction.options.getString("제목", true);
  const content = interaction.options.getString("내용", true);
  const mentionEveryone = interaction.options.getBoolean("전체알림") ?? false;
  const targetChannel =
    (interaction.options.getChannel("채널") as TextChannel | null) ??
    (findChannelByKey(guild, "announcements") as TextChannel | null);

  if (!targetChannel || targetChannel.type !== ChannelType.GuildText) {
    await interaction.reply({
      content: "⚠️ 게시할 텍스트 채널을 찾을 수 없어요. `채널` 옵션으로 직접 지정해주세요.",
      ephemeral: true,
    });
    return;
  }

  const embed = new EmbedBuilder()
    .setTitle(`📢 ${title}`)
    .setDescription(content)
    .setColor(0xf1c40f)
    .setFooter({
      text: `${interaction.user.tag} 님이 게시함`,
      iconURL: interaction.user.displayAvatarURL(),
    })
    .setTimestamp();

  await targetChannel.send({
    content: mentionEveryone ? "@everyone" : undefined,
    embeds: [embed],
  });

  await interaction.reply({
    content: `✅ ${targetChannel} 채널에 공지를 게시했어요.`,
    ephemeral: true,
  });
}
