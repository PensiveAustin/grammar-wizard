console.log("register.js loaded");

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("registerForm");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        const account_name = document
            .getElementById("account-name")
            .value
            .trim();

        const password = document
            .getElementById("password")
            .value;

        try {

            const response = await fetch(
                "https://grammarwizard-api.official-austin1228.workers.dev/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        account_name,
                        password
                    })
                }
            );

            const result = await response.json();

            alert(result.message);

            if (result.success) {
                window.location.href = "login.html";
            }

        } catch (err) {
            console.error(err);
            alert("Unable to connect to the server.");
        }

    });

});