import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  TextChannel,
} from "discord.js";

export const VERIFY_BUTTON_ID = "studyhub_verify_button";

export async function postVerifyPanel(channel: TextChannel) {
  const embed = new EmbedBuilder()
    .setTitle("✅ StudyHub 서버 인증")
    .setDescription(
      [
        "아래 **인증하기** 버튼을 누르면 서버의 모든 채널이 열립니다.",
        "",
        "인증 전에는 `📢 공지 & 시작` 카테고리만 볼 수 있어요.",
        "`📜│규칙`을 먼저 읽고 인증해주세요.",
      ].join("\n")
    )
    .setColor(0x2ecc71);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(VERIFY_BUTTON_ID)
      .setLabel("인증하기")
      .setEmoji("✅")
      .setStyle(ButtonStyle.Success)
  );

  const messages = await channel.messages.fetch({ limit: 10 });
  const already = messages.find(
    (m) => m.author.id === channel.client.user?.id && m.embeds[0]?.title === "✅ StudyHub 서버 인증"
  );
  if (already) {
    await already.edit({ embeds: [embed], components: [row] });
  } else {
    await channel.send({ embeds: [embed], components: [row] });
  }
}
