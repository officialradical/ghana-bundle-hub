# Ghana Bundle Hub — new website starter

## Included
- Responsive mobile-first bundle storefront
- Bundle selection and order summary
- Ghana phone number validation
- Network selector (MTN, Telecel, AT)
- Checkout frontend prepared to call `/api/create-payment`
- Vercel serverless API placeholders

## Bundle prices currently shown
- 1GB — GH₵5
- 2GB — GH₵10
- 5GB — GH₵25
- 10GB — GH₵50
- 15GB — GH₵75
- 20GB — GH₵100

## Important
This is the new storefront starter, not yet a live payment-and-delivery system.
The API files are safe placeholders. They do not charge customers or claim payments are successful.

Before taking real orders, complete these steps:
1. Confirm the bundle supplier/API and exact product IDs for each bundle and network.
2. Implement Moolre checkout using the current merchant API docs.
3. Store Moolre credentials only as server-side Vercel Environment Variables.
4. Create a database for orders (including unique order ID, amount, network, recipient, and status).
5. Verify payments server-to-server or by authenticated webhook. Never mark an order paid from a browser redirect alone.
6. Call the supplier API only after confirmed payment; handle retries and duplicate webhooks safely.
7. Add an admin dashboard with protected login and order/refund/support tools.
8. Test with Moolre test mode before enabling live payments.

## Deploy on Vercel
1. Upload this project to a new GitHub repository.
2. Import the repository into Vercel.
3. Deploy the project.
4. Add environment variables only after the Moolre integration is implemented.
5. Connect your domain in Vercel.

Do not commit API keys, passwords, or secret credentials to GitHub.
