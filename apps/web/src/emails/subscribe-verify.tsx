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

interface SubscribeVerifyEmailProps {
  roadmapName: string;
  verifyUrl: string;
}

export default function SubscribeVerifyEmail({
  roadmapName,
  verifyUrl,
}: SubscribeVerifyEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Confirm your subscription to {roadmapName}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Confirm your subscription</Heading>
          <Text style={text}>
            You subscribed to updates for <strong>{roadmapName}</strong>.
            Confirm below to receive notifications when items ship.
          </Text>
          <Section style={buttonContainer}>
            <Button style={button} href={verifyUrl}>
              Confirm Subscription
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            If you didn&apos;t subscribe, you can safely ignore this email.
          </Text>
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
