const user = JSON.parse(localStorage.getItem("user"));

const user_id = user.id;
const score = 25; // Replace with the user's actual score

await fetch(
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