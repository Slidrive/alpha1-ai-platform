# Gen X Vitamins and Fitness

Store, gym preview, monthly plan pricing, order tracking and owner area. Next.js, with one SQLite file for data. Runs on one server with Node 22.13 or newer.

    npm ci
    cp .env.example .env.local     # every setting is explained in the file
    npm run owner-setup            # makes the owner password and authenticator secret
    npm run build && npm start

- Practice everything: set `CHECKOUT_TEST_MODE=1`. A street starting with "Fail" or "Busy" shows how supplier problems look.
- Owner area: `/admin`. Products go live there, one at a time, once nothing is missing.
- Tests: `npm test`
- Back up the `DATA_DIR` folder. It holds customer addresses. Run one copy of the site at a time.

Products live in `lib/products.ts` and `lib/shelf.ts`. Brand prices and labels were read on January 1, 2027. Check them again, and get each brand's written approval, before selling.

Not built: billing for monthly programs, customer accounts, AI Dressing Room, food plans, the real gym.
Not tested with real accounts: Stripe, Printful, Resend. Supliful orders are placed by hand from the owner area.
