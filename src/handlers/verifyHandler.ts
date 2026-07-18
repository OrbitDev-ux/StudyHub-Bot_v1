import { ButtonInteraction, GuildMember } from "discord.js";
import { ROLE_DEFS } from "../config";

export async function handleVerifyButton(interaction: ButtonInteraction) {
  const member = interaction.member as GuildMember;
  const guild = interaction.guild!;

  const verifiedDef = ROLE_DEFS.find((r) => r.key === "verified")!;
  const unverifiedDef = ROLE_DEFS.find((r) => r.key === "unverified")!;

  const verifiedRole = guild.roles.cache.find((r) => r.name === verifiedDef.name);
  const unverifiedRole = guild.roles.cache.find((r) => r.name === unverifiedDef.name);

  if (!verifiedRole) {
    await interaction.reply({
      content: "⚠️ 서버에 인증됨 역할이 없어요. 관리자가 `/setup-server`를 먼저 실행해야 해요.",
      ephemeral: true,
    });
    return;
  }

  if (member.roles.cache.has(verifiedRole.id)) {
    await interaction.reply({ content: "이미 인증되어 있어요 ✅", ephemeral: true });
    return;
  }

  await member.roles.add(verifiedRole, "인증 패널 버튼 클릭");
  if (unverifiedRole && member.roles.cache.has(unverifiedRole.id)) {
    await member.roles.remove(unverifiedRole, "인증 완료");
  }

  await interaction.reply({
    content: "✅ 인증이 완료됐어요! 이제 모든 채널을 이용할 수 있어요.",
    ephemeral: true,
  });
}
