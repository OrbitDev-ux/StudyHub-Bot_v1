import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";

export const data = new SlashCommandBuilder()
  .setName("server-template")
  .setDescription("이 서버의 Discord 템플릿 링크를 생성/갱신합니다 (관리자 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  await interaction.deferReply({ ephemeral: true });

  try {
    const templates = await guild.fetchTemplates();
    let template = templates.first();
    if (template) {
      template = await template.sync();
    } else {
      template = await guild.createTemplate(
        "StudyHub 서버 템플릿",
        "역할/채널 구조 복제용 템플릿"
      );
    }

    await interaction.editReply({
      content: [
        "✅ 서버 템플릿 링크가 준비됐어요:",
        `https://discord.new/${template.code}`,
        "",
        "⚠️ 이 링크가 있으면 누구나 이 서버와 동일한 구조로 새 서버를 만들 수 있어요. 신뢰할 수 있는 사람에게만 공유하세요.",
      ].join("\n"),
    });
  } catch (err) {
    console.error("서버 템플릿 생성 실패:", err);
    await interaction.editReply({
      content: "⚠️ 템플릿 생성에 실패했어요. 봇에게 '서버 관리' 권한이 있는지 확인해주세요.",
    });
  }
}
