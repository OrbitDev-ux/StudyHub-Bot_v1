import { ChatInputCommandInteraction, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { addBannedWord, getBannedWords, removeBannedWord } from "../utils/automod";

export const data = new SlashCommandBuilder()
  .setName("automod")
  .setDescription("자동 모더레이션 금지어를 관리합니다 (관리자 전용)")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addSubcommand((sub) =>
    sub
      .setName("add")
      .setDescription("금지어를 추가합니다")
      .addStringOption((option) =>
        option.setName("단어").setDescription("추가할 금지어").setRequired(true)
      )
  )
  .addSubcommand((sub) =>
    sub
      .setName("remove")
      .setDescription("금지어를 삭제합니다")
      .addStringOption((option) =>
        option.setName("단어").setDescription("삭제할 금지어").setRequired(true)
      )
  )
  .addSubcommand((sub) => sub.setName("list").setDescription("금지어 목록을 확인합니다"));

export async function execute(interaction: ChatInputCommandInteraction) {
  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({ content: "서버 안에서만 실행할 수 있어요.", ephemeral: true });
    return;
  }

  const sub = interaction.options.getSubcommand();

  if (sub === "add") {
    const word = interaction.options.getString("단어", true);
    const words = addBannedWord(guild.id, word);
    await interaction.reply({
      content: `✅ 금지어 목록에 "${word}"를 추가했어요. (총 ${words.length}개)`,
      ephemeral: true,
    });
    return;
  }

  if (sub === "remove") {
    const word = interaction.options.getString("단어", true);
    const words = removeBannedWord(guild.id, word);
    await interaction.reply({
      content: `✅ 금지어 목록에서 "${word}"를 삭제했어요. (총 ${words.length}개)`,
      ephemeral: true,
    });
    return;
  }

  const words = getBannedWords(guild.id);
  await interaction.reply({
    content: words.length
      ? `현재 금지어 목록:\n${words.map((w) => `\`${w}\``).join(", ")}`
      : "등록된 금지어가 없어요. `/automod add`로 추가해보세요.",
    ephemeral: true,
  });
}
