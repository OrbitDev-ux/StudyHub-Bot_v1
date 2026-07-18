import { ChannelType, PermissionFlagsBits } from "discord.js";

/**
 * 역할 정의
 * key는 코드 내부에서 역할을 참조할 때 쓰는 고유 식별자입니다.
 * order가 낮을수록 서버 역할 목록에서 위쪽(높은 권한)에 위치합니다.
 */
export const ROLE_DEFS = [
  {
    key: "admin",
    name: "👑 Admin",
    color: 0xE74C3C,
    hoist: true,
    permissions: [PermissionFlagsBits.Administrator],
  },
  {
    key: "moderator",
    name: "🛡️ Moderator",
    color: 0x3498DB,
    hoist: true,
    permissions: [
      PermissionFlagsBits.ModerateMembers,
      PermissionFlagsBits.KickMembers,
      PermissionFlagsBits.BanMembers,
      PermissionFlagsBits.ManageMessages,
    ],
  },
  {
    key: "support",
    name: "🎫 Support",
    color: 0x1ABC9C,
    hoist: true,
    permissions: [PermissionFlagsBits.ManageMessages],
  },
  { key: "platinum", name: "🥇 Platinum", color: 0xB9F2FF, hoist: true, permissions: [] },
  { key: "gold", name: "🥈 Gold", color: 0xF1C40F, hoist: true, permissions: [] },
  { key: "silver", name: "🥉 Silver", color: 0xBDC3C7, hoist: true, permissions: [] },
  { key: "bronze", name: "🔰 Bronze", color: 0xCD7F32, hoist: true, permissions: [] },
  { key: "pro", name: "💎 Pro", color: 0x9B59B6, hoist: false, permissions: [] },
  { key: "basic", name: "⭐ Basic", color: 0x5DADE2, hoist: false, permissions: [] },
  { key: "free", name: "🆓 Free", color: 0x95A5A6, hoist: false, permissions: [] },
  { key: "verified", name: "✅ 인증됨", color: 0x2ECC71, hoist: false, permissions: [] },
  { key: "unverified", name: "🚫 미인증", color: 0x7F8C8D, hoist: false, permissions: [] },
  { key: "beta", name: "🧪 베타테스터", color: 0xE67E22, hoist: false, permissions: [] },
  { key: "contributor", name: "🤝 기여자", color: 0x2C3E50, hoist: false, permissions: [] },
  {
    key: "bot",
    name: "🤖 StudyBot",
    color: 0x34495E,
    hoist: false,
    permissions: [],
  },
] as const;

export type RoleKey = (typeof ROLE_DEFS)[number]["key"];

/**
 * 채널 구조 정의. categories 배열 순서대로 서버에 생성됩니다.
 * access는 해당 카테고리를 볼 수 있는 역할 key 목록입니다.
 * "everyone"이 포함되면 @everyone도 접근 가능합니다.
 */
export const CATEGORY_DEFS = [
  {
    key: "start",
    name: "📢 공지 & 시작",
    access: ["everyone"] as (RoleKey | "everyone")[],
    channels: [
      { key: "announcements", name: "📌│공지사항", type: ChannelType.GuildText, readonly: true },
      { key: "rules", name: "📜│규칙", type: ChannelType.GuildText, readonly: true },
      { key: "verify", name: "✅│인증하기", type: ChannelType.GuildText, readonly: true },
      { key: "intro", name: "👋│자기소개", type: ChannelType.GuildText },
      { key: "patchnotes", name: "🆕│패치노트", type: ChannelType.GuildText, readonly: true },
    ],
  },
  {
    key: "community",
    name: "💬 커뮤니티",
    access: ["verified"] as (RoleKey | "everyone")[],
    channels: [
      { key: "chat", name: "💬│잡담", type: ChannelType.GuildText },
      { key: "study-check", name: "📚│스터디-인증", type: ChannelType.GuildText },
      { key: "rank-flex", name: "🏆│랭킹-자랑", type: ChannelType.GuildText },
      { key: "streak", name: "🔥│연속학습-스트릭", type: ChannelType.GuildText },
      { key: "subjects", name: "📖│과목별-토론", type: ChannelType.GuildText },
    ],
  },
  {
    key: "dev",
    name: "🛠️ 개발",
    access: ["verified"] as (RoleKey | "everyone")[],
    channels: [
      { key: "dev-general", name: "💻│개발-일반", type: ChannelType.GuildText },
      { key: "bug-report", name: "🐛│버그-제보", type: ChannelType.GuildText },
      { key: "feature-request", name: "💡│기능-제안", type: ChannelType.GuildText },
      { key: "pr-review", name: "🔍│pr-리뷰", type: ChannelType.GuildText },
      { key: "deploy-log", name: "🚀│배포-로그", type: ChannelType.GuildText, readonly: true },
    ],
  },
  {
    key: "support-cat",
    name: "🎧 지원",
    access: ["verified"] as (RoleKey | "everyone")[],
    channels: [
      { key: "qna", name: "❓│질문-답변", type: ChannelType.GuildText },
      { key: "ticket-panel", name: "🎫│문의하기", type: ChannelType.GuildText, readonly: true },
      { key: "billing", name: "💳│결제-문의", type: ChannelType.GuildText },
    ],
  },
  {
    key: "admin-only",
    name: "🔒 관리자 전용",
    access: ["admin", "moderator"] as (RoleKey | "everyone")[],
    channels: [
      { key: "join-leave-log", name: "📥│입장-퇴장-로그", type: ChannelType.GuildText, readonly: true },
      { key: "mod-log", name: "🛡️│모더레이션-로그", type: ChannelType.GuildText, readonly: true },
      { key: "ticket-archive", name: "🎟️│티켓-현황", type: ChannelType.GuildText, readonly: true },
    ],
  },
  {
    key: "voice",
    name: "🔊 음성 채널",
    access: ["verified"] as (RoleKey | "everyone")[],
    channels: [
      { key: "voice-study", name: "🎙️│스터디-캠", type: ChannelType.GuildVoice },
      { key: "voice-dev", name: "🛠️│개발-미팅", type: ChannelType.GuildVoice },
    ],
  },
] as const;

// Support 역할은 관리자 전용 카테고리 중 티켓-현황만 볼 수 있게 별도 처리
export const SUPPORT_EXTRA_CHANNEL_KEYS = ["ticket-archive"];

export const TICKET_CATEGORIES = [
  { id: "general", label: "일반 문의", emoji: "❓" },
  { id: "bug", label: "버그 제보", emoji: "🐛" },
  { id: "payment", label: "결제 문의", emoji: "💳" },
  { id: "report", label: "신고", emoji: "🚨" },
] as const;
