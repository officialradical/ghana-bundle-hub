
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      message: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.FRICOPAY_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        message: "Fricopay API key is not configured"
      });
    }

    const response = await fetch(
      "https://fricopay.com/devapi/cheap-data/networks",
      {
        method: "GET",
        headers: {
          "Authorization": "Bearer " + apiKey,
          "Accept": "application/json"
        }
      }
    );

    const result = await response.json();

    return res.status(response.status).json(result);

  } catch (error) {
    return res.status(500).json({
      message: "Could not connect to Fricopay"
    });
  }
}
