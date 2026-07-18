import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { copyGuildStructure } from "../utils/copyGuild";

export const data = new SlashCommandBuilder()
  .setName("server-copy")
  .setDescription("현재 서버의 역할/채널 구조를 다른 서버로 복사합니다 (관리자 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption((option) =>
    option
      .setName("대상서버id")
      .setDescription("복사해 넣을 대상 서버의 ID (봇이 이미 참여 중이어야 함)")
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  const source = interaction.guild;
  if (!source) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const targetId = interaction.options.getString("대상서버id", true);
  if (targetId === source.id) {
    await interaction.reply({ content: "⚠️ 같은 서버로는 복사할 수 없어요.", ephemeral: true });
    return;
  }

  const target = interaction.client.guilds.cache.get(targetId);
  if (!target) {
    await interaction.reply({
      content: "⚠️ 봇이 그 서버에 없어요. 먼저 대상 서버에 봇을 초대해주세요.",
      ephemeral: true,
    });
    return;
  }

  const targetMember = await target.members.fetch(interaction.user.id).catch(() => null);
  if (!targetMember || !targetMember.permissions.has(PermissionFlagsBits.Administrator)) {
    await interaction.reply({
      content: "⚠️ 대상 서버에서도 관리자 권한이 있어야 복사할 수 있어요.",
      ephemeral: true,
    });
    return;
  }

  await interaction.reply({
    content: `⏳ **${source.name}** → **${target.name}** 로 역할/채널 구조를 복사할게요 (몇 분 걸릴 수 있어요)...`,
    ephemeral: true,
  });

  const result = await copyGuildStructure(source, target);

  await interaction.followUp({
    content: `✅ 복사 완료! 역할 ${result.rolesCreated}개, 카테고리 ${result.categoriesCreated}개, 채널 ${result.channelsCreated}개를 새로 만들었어요. (이미 같은 이름이 있으면 건너뛰었어요)`,
    ephemeral: true,
  });
}
