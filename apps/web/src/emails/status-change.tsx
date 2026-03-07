import * as React from "react";
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface StatusChangeEmailProps {
  itemTitle: string;
  oldStatus: string;
  newStatus: string;
  roadmapUrl: string;
  unsubscribeUrl?: string;
}

const statusLabel: Record<string, string> = {
  planned: "Planned",
  "in-progress": "In Progress",
  shipped: "Shipped 🎉",
};

export default function StatusChangeEmail({
  itemTitle,
  oldStatus,
  newStatus,
  roadmapUrl,
  unsubscribeUrl,
}: StatusChangeEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        {itemTitle} is now {statusLabel[newStatus] ?? newStatus}
      </Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Product update 🚀</Heading>
          <Text style={text}>
            <strong>&quot;{itemTitle}&quot;</strong> has moved from{" "}
            <em>{statusLabel[oldStatus] ?? oldStatus}</em> to{" "}
            <strong>{statusLabel[newStatus] ?? newStatus}</strong>.
          </Text>
          <Section style={buttonContainer}>
            <Button style={button} href={roadmapUrl}>
              View Roadmap
            </Button>
          </Section>
          <Hr style={hr} />
          {unsubscribeUrl && (
            <Text style={footer}>
              <a href={unsubscribeUrl} style={{ color: "#999" }}>
                Unsubscribe
              </a>{" "}
              from roadmap updates.
            </Text>
          )}
        </Container>
      </Body>
    </Html>
  );
}

const main = { backgroundColor: "#f6f9fc", fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' };
const container = { backgroundColor: "#ffffff", border: "1px solid #e6ebf1", borderRadius: "8px", margin: "40px auto", padding: "32px", maxWidth: "560px" };
const h1 = { color: "#1a1a2e", fontSize: "24px", marginBottom: "16px" };
const text = { color: "#555", fontSize: "16px", lineHeight: "1.5" };
const buttonContainer = { textAlign: "center" as const, margin: "24px 0" };
const button = { backgroundColor: "#6366f1", borderRadius: "6px", color: "#fff", fontSize: "16px", fontWeight: "bold", padding: "12px 24px", textDecoration: "none" };
const hr = { borderColor: "#e6ebf1", margin: "24px 0" };
const footer = { color: "#999", fontSize: "13px" };
