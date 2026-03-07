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

interface VoteVerifyEmailProps {
  itemTitle: string;
  verifyUrl: string;
}

export default function VoteVerifyEmail({
  itemTitle,
  verifyUrl,
}: VoteVerifyEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Confirm your vote for &quot;{itemTitle}&quot;</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>Confirm your vote</Heading>
          <Text style={text}>
            You voted for <strong>&quot;{itemTitle}&quot;</strong> on the product
            roadmap. Click below to confirm your vote.
          </Text>
          <Section style={buttonContainer}>
            <Button style={button} href={verifyUrl}>
              Confirm Vote
            </Button>
          </Section>
          <Hr style={hr} />
          <Text style={footer}>
            If you didn&apos;t vote, you can safely ignore this email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = {
  backgroundColor: "#f6f9fc",
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};
const container = {
  backgroundColor: "#ffffff",
  border: "1px solid #e6ebf1",
  borderRadius: "8px",
  margin: "40px auto",
  padding: "32px",
  maxWidth: "560px",
};
const h1 = { color: "#1a1a2e", fontSize: "24px", marginBottom: "16px" };
const text = { color: "#555", fontSize: "16px", lineHeight: "1.5" };
const buttonContainer = { textAlign: "center" as const, margin: "24px 0" };
const button = {
  backgroundColor: "#6366f1",
  borderRadius: "6px",
  color: "#fff",
  fontSize: "16px",
  fontWeight: "bold",
  padding: "12px 24px",
  textDecoration: "none",
};
const hr = { borderColor: "#e6ebf1", margin: "24px 0" };
const footer = { color: "#999", fontSize: "13px" };
