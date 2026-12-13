
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed"
    });
  }

  try {
    const {
      amount,
      bundle,
      bundleId,
      network,
      phone,
      recipient
    } = req.body || {};

    // Accept bundle sizes from 1GB to 200GB.
    // Each GB costs GH₵5.
    const match = /^([1-9]\d{0,2})gb$/i.exec(
      String(bundleId || "")
    );

    if (!match) {
      return res.status(400).json({
        message: "Invalid bundle selected"
      });
    }

    const gb = Number(match[1]);

    if (gb < 1 || gb > 200) {
      return res.status(400).json({
        message: "Invalid bundle size"
      });
    }

    const expectedPrice = gb * 5;
    const price = Number(amount);

    if (
      !Number.isFinite(price) ||
      price !== expectedPrice ||
      String(bundle || "").toUpperCase() !== gb + "GB"
    ) {
      return res.status(400).json({
        message: "Invalid bundle amount"
      });
    }

    // Accept either phone or recipient from the website.
    let destinationPhone = String(
      recipient || phone || ""
    ).trim().replace(/\D/g, "");

    if (destinationPhone.startsWith("233")) {
      destinationPhone = "0" + destinationPhone.slice(3);
    }

    if (
      !["MTN", "Telecel", "AT"].includes(network) ||
      !/^0\d{9}$/.test(destinationPhone)
    ) {
      return res.status(400).json({
        message: "Please provide a valid network and 10-digit Ghana phone number"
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
            phone: destinationPhone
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
