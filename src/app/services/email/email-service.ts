import { existsSync, readFileSync } from "fs";
import path from "path";
import { google } from "googleapis";

export type EmailData = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
};

export class EmailService {
  private static readonly defaultCredentialsFile =
    "client_secret_400536007716-ilqd4otd46i2636e2tq64ukokj9hjuh0.apps.googleusercontent.com.json";

  private sender: string;
  private gmail: ReturnType<typeof google.gmail>;
  private isConfigured: boolean;

  constructor() {
    this.sender =
      process.env.EMAIL_FROM ||
      "文フェススタンプラリー <takatsukifes2026.versear@gmail.com>";

    const credentials = this.loadOAuthClientCredentials();
    const refreshToken = process.env.GMAIL_REFRESH_TOKEN;

    this.isConfigured = Boolean(
      credentials.clientId && credentials.clientSecret && refreshToken,
    );

    const oauth2Client = new google.auth.OAuth2(
      credentials.clientId,
      credentials.clientSecret,
    );
    if (refreshToken) {
      oauth2Client.setCredentials({ refresh_token: refreshToken });
    }

    this.gmail = google.gmail({ version: "v1", auth: oauth2Client });

    if (this.isConfigured) {
      console.log("Gmail APIサービス初期化完了");
    } else {
      console.warn(
        "Gmail APIの設定が不足しています: GMAIL_CLIENT_ID/GMAIL_CLIENT_SECRET または GMAIL_CLIENT_SECRET_JSON と GMAIL_REFRESH_TOKEN を確認してください",
      );
    }
  }

  async sendEmail(data: EmailData): Promise<boolean> {
    if (!this.isConfigured) {
      console.error("メール送信失敗: Gmail APIの設定が不足しています");
      return false;
    }

    try {
      const { to, subject, html, text, from = this.sender } = data;
      const recipients = Array.isArray(to) ? to : [to];
      const raw = this.buildRawMessage({
        from,
        to: recipients,
        subject,
        html,
        text: text || this.convertToPlainText(html),
      });

      const result = await this.gmail.users.messages.send({
        userId: "me",
        requestBody: { raw },
      });

      console.log("メール送信成功:", result.data.id);
      return true;
    } catch (error) {
      console.error("メール送信失敗:", error);
      return false;
    }
  }

  private loadOAuthClientCredentials(): {
    clientId?: string;
    clientSecret?: string;
  } {
    if (process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET) {
      return {
        clientId: process.env.GMAIL_CLIENT_ID,
        clientSecret: process.env.GMAIL_CLIENT_SECRET,
      };
    }

    if (process.env.GMAIL_CLIENT_SECRET_JSON) {
      return this.parseOAuthClientCredentials(process.env.GMAIL_CLIENT_SECRET_JSON);
    }

    if (process.env.NODE_ENV === "production") {
      console.error(
        "Gmail APIの設定が見つかりません: GMAIL_CLIENT_ID/GMAIL_CLIENT_SECRET または GMAIL_CLIENT_SECRET_JSON を設定してください",
      );
      return {};
    }

    const credentialsPath = path.join(
      process.cwd(),
      process.env.GMAIL_CLIENT_SECRET_FILE ||
        EmailService.defaultCredentialsFile,
    );

    if (!existsSync(credentialsPath)) {
      console.error(
        `Gmail APIの設定が見つかりません: GMAIL_CLIENT_ID/GMAIL_CLIENT_SECRET または OAuth JSON (${credentialsPath}) を設定してください`,
      );
      return {};
    }

    try {
      return this.parseOAuthClientCredentials(readFileSync(credentialsPath, "utf8"));
    } catch (error) {
      console.error("Gmail APIのOAuthクライアントJSONを読み込めません:", error);
      return {};
    }
  }

  private parseOAuthClientCredentials(json: string): {
    clientId?: string;
    clientSecret?: string;
  } {
    try {
      const credentials = JSON.parse(json) as {
        web?: { client_id?: string; client_secret?: string };
        installed?: { client_id?: string; client_secret?: string };
      };
      const oauthClient = credentials.web || credentials.installed;

      return {
        clientId: oauthClient?.client_id,
        clientSecret: oauthClient?.client_secret,
      };
    } catch (error) {
      console.error("Gmail APIのOAuthクライアントJSONを解析できません:", error);
      return {};
    }
  }

  private buildRawMessage(data: {
    from: string;
    to: string[];
    subject: string;
    html: string;
    text: string;
  }): string {
    const boundary = `boundary_${Date.now().toString(36)}`;
    const headers = [
      `From: ${this.formatAddress(data.from)}`,
      `To: ${data.to.map((recipient) => this.formatAddress(recipient)).join(", ")}`,
      `Subject: ${this.encodeHeader(data.subject)}`,
      "MIME-Version: 1.0",
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ];

    const message = [
      ...headers,
      "",
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      this.encodeBase64(data.text),
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64",
      "",
      this.encodeBase64(data.html),
      `--${boundary}--`,
      "",
    ].join("\r\n");

    return this.encodeBase64Url(message);
  }

  private formatAddress(address: string): string {
    const sanitized = this.sanitizeHeaderValue(address);
    const match = sanitized.match(/^(.*?)\s*<([^<>]+)>$/);

    if (!match) {
      return sanitized;
    }

    const displayName = match[1].trim().replace(/^"|"$/g, "");
    const email = match[2].trim();

    return displayName
      ? `${this.encodeHeader(displayName)} <${email}>`
      : `<${email}>`;
  }

  private sanitizeHeaderValue(value: string): string {
    return value.replace(/[\r\n]+/g, " ").trim();
  }

  private encodeHeader(value: string): string {
    const sanitized = this.sanitizeHeaderValue(value);

    if (/^[\x20-\x7E]*$/.test(sanitized)) {
      return sanitized;
    }

    return `=?UTF-8?B?${this.encodeBase64(sanitized)}?=`;
  }

  private encodeBase64(value: string): string {
    return Buffer.from(value, "utf8").toString("base64");
  }

  private encodeBase64Url(value: string): string {
    return this.encodeBase64(value)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/g, "");
  }

  private convertToPlainText(html: string): string {
    return html
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<[^>]*>?/gm, "")
      .replace(/&nbsp;/g, " ")
      .replace(/\n\s*\n/g, "\n\n")
      .trim();
  }
}

export const emailService = new EmailService();
