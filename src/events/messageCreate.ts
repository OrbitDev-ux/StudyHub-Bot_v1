import { EmbedBuilder, Message, PermissionFlagsBits, TextChannel } from "discord.js";
import { findBannedWord } from "../utils/automod";
import { addWarning } from "../utils/warnings";
import { findChannelByKey } from "../utils/setupGuild";

const SPAM_WINDOW_MS = 7000;
const SPAM_MESSAGE_THRESHOLD = 5;
const AUTO_TIMEOUT_WARNING_THRESHOLD = 3;
const AUTO_TIMEOUT_MS = 10 * 60 * 1000;

const recentMessages = new Map<string, { count: number; firstTimestamp: number }>();

/** 짧은 시간 안에 메시지를 많이 보내면(도배) true를 반환 */
function isFlooding(userId: string, channelId: string): boolean {
  const key = `${channelId}:${userId}`;
  const now = Date.now();
  const entry = recentMessages.get(key);

  if (!entry || now - entry.firstTimestamp > SPAM_WINDOW_MS) {
    recentMessages.set(key, { count: 1, firstTimestamp: now });
    return false;
  }

  entry.count += 1;
  if (entry.count >= SPAM_MESSAGE_THRESHOLD) {
    recentMessages.delete(key);
    return true;
  }
  return false;
}

export async function onMessageCreate(message: Message) {
  if (message.author.bot || !message.guild || !message.member) return;
  if (message.member.permissions.has(PermissionFlagsBits.ManageMessages)) return;

  const bannedWord = findBannedWord(message.guild.id, message.content);
  const flooding = isFlooding(message.author.id, message.channelId);
  if (!bannedWord && !flooding) return;

  const reason = bannedWord ? `금지어 사용 ("${bannedWord}")` : "짧은 시간 내 메시지 도배";

  await message.delete().catch(() => {});

  const warnings = addWarning(message.guild.id, message.author.id, {
    reason: `[자동] ${reason}`,
    moderatorId: message.client.user?.id ?? "auto",
    timestamp: Date.now(),
  });

  const logChannel = findChannelByKey(message.guild, "mod-log") as TextChannel | null;
  const embed = new EmbedBuilder()
    .setTitle("🤖 자동 모더레이션")
    .setColor(0xe67e22)
    .addFields(
      { name: "유저", value: `${message.author.tag} (${message.author.id})`, inline: false },
      { name: "채널", value: `<#${message.channelId}>`, inline: true },
      { name: "사유", value: reason, inline: true },
      { name: "누적 경고", value: `${warnings.length}회`, inline: true }
    )
    .setTimestamp();
  if (logChannel) await logChannel.send({ embeds: [embed] }).catch(() => {});

  if (warnings.length >= AUTO_TIMEOUT_WARNING_THRESHOLD) {
    await message.member
      .timeout(AUTO_TIMEOUT_MS, `자동 경고 ${warnings.length}회 누적`)
      .catch(() => {});
    if (logChannel) {
      await logChannel
        .send({
          content: `⏱️ <@${message.author.id}> 님이 자동 경고 ${warnings.length}회 누적으로 10분간 타임아웃 처리됐어요.`,
        })
        .catch(() => {});
    }
  }
}
