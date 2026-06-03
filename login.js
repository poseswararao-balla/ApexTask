async function login() {

    const data = {

        email: document.getElementById("email").value,

        password: document.getElementById("password").value

    };

    const response = await fetch(
        "http://localhost:5000/login",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(data)
        }
    );

    const result = await response.json();

    if (result.success) {

        localStorage.setItem("user", data.email);

        alert("Login Successful");

        window.location = "dashboard.html";

    } else {

        alert("Invalid Email or Password");

    }

}