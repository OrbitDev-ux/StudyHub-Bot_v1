import crypto from "crypto";
import http, { IncomingMessage, ServerResponse } from "http";
import { Client, EmbedBuilder, TextChannel } from "discord.js";
import { findChannelByKey } from "../utils/setupGuild";

const WEBHOOK_PATH = "/webhook/github";

interface GithubCommit {
  id: string;
  message: string;
  url: string;
  timestamp: string;
  author: { name: string; username?: string };
}

interface GithubPushPayload {
  ref: string;
  repository: { full_name: string };
  commits: GithubCommit[];
}

function readRawBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

/** 원본 바디를 기준으로 HMAC 서명을 검증 (JSON 재직렬화하면 서명이 어긋나므로 반드시 raw buffer로 비교) */
function verifySignature(secret: string, rawBody: Buffer, signatureHeader?: string): boolean {
  if (!signatureHeader) return false;
  const expected = "sha256=" + crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const expectedBuf = Buffer.from(expected);
  const actualBuf = Buffer.from(signatureHeader);
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

/**
 * GitHub push 웹훅을 받아서 지정한 레포/브랜치의 커밋을 #🆕│패치노트 채널에 게시합니다.
 * WEBHOOK_SECRET이 없으면 서버를 켜지 않음 (서명 검증 없이는 아무나 위조 요청을 보낼 수 있어 위험).
 */
export function startGithubWebhookServer(client: Client) {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    console.log("ℹ️ WEBHOOK_SECRET이 없어서 GitHub 웹훅 서버를 시작하지 않았어요 (패치노트 자동 게시 기능 비활성화).");
    return;
  }

  const port = Number(process.env.WEBHOOK_PORT ?? 3000);
  const targetRepo = process.env.PATCHNOTES_REPO; // "owner/repo" 형식, 비어있으면 모든 레포 허용
  const targetBranch = process.env.PATCHNOTES_BRANCH ?? "main";

  const server = http.createServer(async (req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== "POST" || req.url !== WEBHOOK_PATH) {
      res.writeHead(404).end();
      return;
    }

    const rawBody = await readRawBody(req);
    const signatureHeader = req.headers["x-hub-signature-256"];
    const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader;

    if (!verifySignature(secret, rawBody, signature)) {
      res.writeHead(401).end("invalid signature");
      return;
    }

    res.writeHead(200).end("ok");

    const event = req.headers["x-github-event"];
    if (event === "ping") {
      console.log("✅ GitHub 웹훅 ping 수신 - 연동 확인 완료");
      return;
    }
    if (event !== "push") return;

    let payload: GithubPushPayload;
    try {
      payload = JSON.parse(rawBody.toString("utf-8"));
    } catch {
      return;
    }

    if (targetRepo && payload.repository.full_name !== targetRepo) return;
    if (payload.ref !== `refs/heads/${targetBranch}`) return;
    if (!payload.commits?.length) return;

    const guildId = process.env.GUILD_ID;
    const guild = guildId ? client.guilds.cache.get(guildId) : client.guilds.cache.first();
    if (!guild) return;

    const channel = findChannelByKey(guild, "patchnotes") as TextChannel | null;
    if (!channel) return;

    for (const commit of payload.commits) {
      const embed = new EmbedBuilder()
        .setTitle("🆕 새 커밋")
        .setURL(commit.url)
        .setDescription(commit.message)
        .addFields(
          { name: "레포", value: payload.repository.full_name, inline: true },
          { name: "작성자", value: commit.author.username ?? commit.author.name, inline: true },
          { name: "커밋", value: `\`${commit.id.slice(0, 7)}\``, inline: true }
        )
        .setColor(0x2ecc71)
        .setTimestamp(new Date(commit.timestamp));

      await channel.send({ embeds: [embed] }).catch(() => {});
    }
  });

  server.listen(port, () => {
    console.log(`✅ GitHub 웹훅 서버 대기 중: http://localhost:${port}${WEBHOOK_PATH}`);
  });
}
