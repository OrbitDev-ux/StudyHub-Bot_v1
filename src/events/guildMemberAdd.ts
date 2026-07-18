import { EmbedBuilder, GuildMember, TextChannel } from "discord.js";
import { ROLE_DEFS } from "../config";
import { findChannelByKey } from "../utils/setupGuild";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function onGuildMemberAdd(member: GuildMember) {
  const unverifiedDef = ROLE_DEFS.find((r) => r.key === "unverified")!;
  const unverifiedRole = member.guild.roles.cache.find((r) => r.name === unverifiedDef.name);
  if (unverifiedRole) {
    await member.roles.add(unverifiedRole, "신규 입장, 인증 대기").catch(() => {});
  }

  const logChannel = findChannelByKey(member.guild, "join-leave-log") as TextChannel | null;
  if (!logChannel) return;

  const accountAgeMs = Date.now() - member.user.createdTimestamp;
  const isNewAccount = accountAgeMs < SEVEN_DAYS_MS;

  const embed = new EmbedBuilder()
    .setTitle("📥 입장")
    .setColor(0x2ecc71)
    .setThumbnail(member.user.displayAvatarURL())
    .addFields(
      { name: "유저", value: `${member.user.tag} (<@${member.id}>)`, inline: false },
      { name: "유저 ID", value: member.id, inline: true },
      {
        name: "계정 생성일",
        value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>${isNewAccount ? " ⚠️ 생성 7일 미만" : ""}`,
        inline: true,
      },
      { name: "현재 서버 인원", value: `${member.guild.memberCount}명`, inline: true }
    )
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
}
