import { Resend } from "resend";
import { render } from "@react-email/components";
import VoteVerifyEmail from "@/emails/vote-verify";
import SubscribeVerifyEmail from "@/emails/subscribe-verify";
import StatusChangeEmail from "@/emails/status-change";

let _resend: Resend | undefined;

function getResend(): Resend {
  if (_resend) return _resend;
  if (!process.env.RESEND_API_KEY) throw new Error("RESEND_API_KEY not set");
  _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

const FROM = "RoadmapKit <noreply@roadmapkit.threestack.io>";

export async function sendVoteVerification(
  email: string,
  itemTitle: string,
  verifyUrl: string
) {
  const html = await render(VoteVerifyEmail({ itemTitle, verifyUrl }));
  return getResend().emails.send({
    from: FROM,
    to: email,
    subject: `Confirm your vote for "${itemTitle}"`,
    html,
  });
}

export async function sendSubscribeVerification(
  email: string,
  roadmapName: string,
  verifyUrl: string
) {
  const html = await render(SubscribeVerifyEmail({ roadmapName, verifyUrl }));
  return getResend().emails.send({
    from: FROM,
    to: email,
    subject: `Confirm your subscription to ${roadmapName}`,
    html,
  });
}

export async function sendStatusChange(
  emails: string[],
  itemTitle: string,
  oldStatus: string,
  newStatus: string,
  roadmapUrl: string
) {
  if (emails.length === 0) return;
  const html = await render(
    StatusChangeEmail({ itemTitle, oldStatus, newStatus, roadmapUrl })
  );
  // Batch send — Resend supports up to 100 per call
  const batches: string[][] = [];
  for (let i = 0; i < emails.length; i += 50) {
    batches.push(emails.slice(i, i + 50));
  }
  for (const batch of batches) {
    await Promise.all(
      batch.map((to) =>
        getResend().emails.send({
          from: FROM,
          to,
          subject: `Update: "${itemTitle}" is now ${newStatus}`,
          html,
        })
      )
    );
  }
}
