const user = JSON.parse(localStorage.getItem("user"));

const user_id = user.id;
const score = currentPayload.score; // or your actual quiz score

const response = await fetch(
    "https://grammarwizard-api.official-austin1228.workers.dev/save-pretest",
    {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id,
            score
        })
    }
);

const result = await response.json();

console.log("Response:", result);