# ATHENA phone integration

Configured identity (display only): +233 54 712 6363.

This repository does not yet activate calling, SMS, or WhatsApp. A phone number written in configuration is not proof that a carrier or messaging provider can route traffic to it.

## Before activation

1. Confirm the number can be onboarded with the chosen voice/SMS/WhatsApp provider in Ghana.
2. Verify control of the number using the provider's required verification flow.
3. Check whether the provider supports the number for inbound and outbound voice and SMS. Caller-ID presentation is subject to provider and Ghanaian carrier/regulatory rules; do not spoof caller ID.
4. For WhatsApp, complete the official WhatsApp Business Platform onboarding and display-name/template approvals as required.
5. Store provider credentials as Cloudflare Worker secrets, never in Git.
6. Implement and verify signed provider webhooks before accepting inbound events.
7. Require explicit user confirmation before placing calls or sending messages, and log delivery status without storing message content unnecessarily.

## Current status

- Number recorded as ATHENA's intended identity: yes.
- Voice provider connected: no.
- SMS provider connected: no.
- WhatsApp Business Platform connected: no.
- Inbound/outbound communication tested: no.
