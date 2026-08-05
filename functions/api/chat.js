export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    const body = await request.json();

    // yeah Use environment variable if set, otherwise fallback to your provided key[cite: 4]
    const apiKey = env.GEMINI_API_KEY || "AQ.Ab8RN6K8e8sBKhEeW94ErdpkqGM52eNuqEVJu5Esj7TAbP4Kdg";[cite: 4]

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      }
    );

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err.message,
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
}