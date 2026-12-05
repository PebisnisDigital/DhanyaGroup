# DHANYA GROUP — Static catalogue

HTML/CSS/JS only. No internal reservation, invoice, inventory, account, database, API or payment processing. GitHub main auto-deploys to Vercel. The search and product details are local enquiry helpers, not real-time availability.

## External Indopay checkout
Edit `checkout-links.js` with confirmed public reusable hosted payment links issued for the Dhanya Group merchant. Each product has a stable key. Verify exact product, variant, quantity, final amount and any date/availability rules with the client before adding a link. Do not copy another merchant's links. A fixed-quantity link is selected only for matching quantity; use `quantity: 'external'` only if the provider supports selecting it. For cars, use `driver: 'with-driver'`, `'self-drive'` or `'external'` when supported. The external checkout must collect/confirm required dates and quantities; local selections are not transmitted. If no matching link exists, the website opens the CS WhatsApp enquiry. No secret keys, API tokens, payment webhooks, or private invoice links in this repository. No live checkout has been tested until the merchant supplies real URLs.
