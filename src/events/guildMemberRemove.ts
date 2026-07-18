import { AuditLogEvent, EmbedBuilder, GuildMember, PartialGuildMember, TextChannel } from "discord.js";
import { findChannelByKey } from "../utils/setupGuild";

export async function onGuildMemberRemove(member: GuildMember | PartialGuildMember) {
  const guild = member.guild;
  const logChannel = findChannelByKey(guild, "join-leave-log") as TextChannel | null;
  if (!logChannel) return;

  const roleNames = member.roles?.cache
    ? [...member.roles.cache.values()].filter((r) => r.id !== guild.id).map((r) => r.name)
    : [];

  // 최근 감사 로그에서 킥/밴 여부 확인 (5초 이내 기록만 인정)
  let actionLine = "스스로 나감 (또는 확인 불가)";
  try {
    const kickLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberKick, limit: 5 });
    const banLogs = await guild.fetchAuditLogs({ type: AuditLogEvent.MemberBanAdd, limit: 5 });

    const recentKick = kickLogs.entries.find(
      (e) => e.target?.id === member.id && Date.now() - e.createdTimestamp < 5000
    );
    const recentBan = banLogs.entries.find(
      (e) => e.target?.id === member.id && Date.now() - e.createdTimestamp < 5000
    );

    if (recentBan) {
      actionLine = `🔨 밴 처리 — 집행자: ${recentBan.executor?.tag ?? "알 수 없음"} / 사유: ${recentBan.reason ?? "사유 없음"}`;
    } else if (recentKick) {
      actionLine = `👢 강퇴 — 집행자: ${recentKick.executor?.tag ?? "알 수 없음"} / 사유: ${recentKick.reason ?? "사유 없음"}`;
    }
  } catch {
    // 봇에 감사 로그 조회 권한이 없으면 조용히 무시
  }

  const joinedTimestamp = member.joinedTimestamp;
  const embed = new EmbedBuilder()
    .setTitle("📤 퇴장")
    .setColor(0xe74c3c)
    .setThumbnail(member.user.displayAvatarURL())
    .addFields(
      { name: "유저", value: `${member.user.tag} (${member.id})`, inline: false },
      {
        name: "서버 체류 기간",
        value: joinedTimestamp ? `<t:${Math.floor(joinedTimestamp / 1000)}:R>부터` : "알 수 없음",
        inline: true,
      },
      { name: "처리", value: actionLine, inline: false },
      { name: "보유 역할", value: roleNames.length ? roleNames.join(", ") : "없음", inline: false }
    )
    .setTimestamp();

  await logChannel.send({ embeds: [embed] });
}
