# Storefront Accessibility Lab

[**Open the live demo**](https://meylis-durdyyev.github.io/Storefront-Accessibility-Lab/) · [![Build and publish](https://github.com/meylis-durdyyev/Storefront-Accessibility-Lab/actions/workflows/verify.yml/badge.svg)](https://github.com/meylis-durdyyev/Storefront-Accessibility-Lab/actions/workflows/verify.yml)

A React and TypeScript practice storefront with an accessible checkout flow. Products and orders are fictional. The app collects no payment and sends no checkout data.

## Try the keyboard walkthrough

1. Press **Tab** to reach the skip link. Search for Arduino, then add the kit to the cart.
2. Open the cart and press **Escape**. Focus returns to the cart button. Open it again and choose checkout.
3. Enter a name and submit with email blank. Focus moves to the error summary. Activate the error link to focus the email field. The name stays filled.
4. Enter a fictional email and submit. Focus moves to the practice-order confirmation.

The cart uses a native modal dialog. Search counts and cart additions use polite status messages. The component test checks focus and status behavior with a simulated dialog. Native focus trapping and spoken announcements still need manual browser and screen-reader testing.

## Run locally

Use Node 24 and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
```
