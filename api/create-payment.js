export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const {
      amount,
      bundle,
      network,
      phone
    } = req.body || {};

    // Only allow the bundle prices on your website
    const allowedPrices = [5, 10, 25, 50, 75, 100];
    const price = Number(amount);

    if (!allowedPrices.includes(price)) {
      return res.status(400).json({
        message: "Invalid bundle amount"
      });
    }

    if (!network || !phone) {
      return res.status(400).json({
        message: "Please provide network and phone number"
      });
    }

    const user = process.env.MOOLRE_API_USER;
    const publicKey = process.env.MOOLRE_PUBLIC_KEY;
    const accountNumber = process.env.MOOLRE_ACCOUNT_NUMBER;
    const businessEmail = process.env.MOOLRE_BUSINESS_EMAIL;
    const siteUrl = process.env.SITE_URL;

    if (
      !user ||
      !publicKey ||
      !accountNumber ||
      !businessEmail ||
      !siteUrl
    ) {
      return res.status(500).json({
        message: "Payment server is not configured"
      });
    }

    const externalref =
      "GBH-" + Date.now() + "-" +
      Math.random().toString(36).slice(2, 8);

    const response = await fetch(
      "https://api.moolre.com/embed/link",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-API-USER": user,
          "X-API-PUBKEY": publicKey
        },
        body: JSON.stringify({
          type: 1,
          amount: price.toFixed(2),
          currency: "GHS",
          accountnumber: accountNumber,
          email: businessEmail,
          externalref,
          reusable: "0",
          expiration_time: 60,
          redirect: siteUrl,
          metadata: {
            bundle: bundle || "",
            network,
            phone
          }
        })
      }
    );

    const result = await response.json();

    if (
      result.status === 1 &&
      result.data &&
      result.data.authorization_url
    ) {
      return res.status(200).json({
        authorization_url:
          result.data.authorization_url,
        reference: result.data.reference,
        message: "Payment link created"
      });
    }

    return res.status(400).json({
      message:
        result.message || "Could not create payment link"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Payment server error"
    });
  }
}
