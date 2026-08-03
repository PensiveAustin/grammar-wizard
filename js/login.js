console.log("login.js loaded");

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");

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
                "https://grammarwizard-api.official-austin1228.workers.dev/login",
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

            console.log("Full response:", result);

            if (result.success) {

                console.log("User object:", result.user);

                // Save logged in user
                localStorage.setItem("user", JSON.stringify(result.user));

                console.log(
                    "Saved to localStorage:",
                    localStorage.getItem("user")
                );

                alert("Login successful!");

                console.log("Redirecting to home.html...");

                window.location.href = "home.html";

            } else {

                alert(result.message);

            }

        } catch (err) {

            console.error(err);
            alert("Unable to connect to the server.");

        }

    });

});