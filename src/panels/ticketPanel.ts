import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  TextChannel,
} from "discord.js";
import { TICKET_CATEGORIES } from "../config";

export const TICKET_BUTTON_PREFIX = "studyhub_ticket_open_";
export const TICKET_CLOSE_BUTTON_ID = "studyhub_ticket_close";

export async function postTicketPanel(channel: TextChannel) {
  const embed = new EmbedBuilder()
    .setTitle("🎫 문의하기")
    .setDescription(
      [
        "아래 버튼 중 문의 종류를 선택하면 비공개 문의 채널이 생성됩니다.",
        "운영진이 확인 후 답변드려요.",
        "",
        TICKET_CATEGORIES.map((c) => `${c.emoji} **${c.label}**`).join("\n"),
      ].join("\n")
    )
    .setColor(0x1abc9c);

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    TICKET_CATEGORIES.map((c) =>
      new ButtonBuilder()
        .setCustomId(`${TICKET_BUTTON_PREFIX}${c.id}`)
        .setLabel(c.label)
        .setEmoji(c.emoji)
        .setStyle(ButtonStyle.Secondary)
    )
  );

  const messages = await channel.messages.fetch({ limit: 10 });
  const already = messages.find(
    (m) => m.author.id === channel.client.user?.id && m.embeds[0]?.title === "🎫 문의하기"
  );
  if (already) {
    await already.edit({ embeds: [embed], components: [row] });
  } else {
    await channel.send({ embeds: [embed], components: [row] });
  }
}
