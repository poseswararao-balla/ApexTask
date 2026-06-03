const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());


// REGISTER USER

app.post("/register", (req, res) => {

    let users = JSON.parse(
        fs.readFileSync("users.json")
    );

    users.push(req.body);

    fs.writeFileSync(
        "users.json",
        JSON.stringify(users, null, 2)
    );

    res.json({
        message: "User Registered"
    });

});


// LOGIN USER

app.post("/login", (req, res) => {

    let users = JSON.parse(
        fs.readFileSync("users.json")
    );

    let user = users.find(
        u =>
            u.email === req.body.email &&
            u.password === req.body.password
    );

    if (user) {

        res.json({
            success: true
        });

    } else {

        res.json({
            success: false
        });

    }

});


// GET ALL TASKS

app.get("/tasks", (req, res) => {

    let tasks = JSON.parse(
        fs.readFileSync("tasks.json")
    );

    res.json(tasks);

});


// ADD TASK

app.post("/tasks", (req, res) => {

    let tasks = JSON.parse(
        fs.readFileSync("tasks.json")
    );

    tasks.push(req.body);

    fs.writeFileSync(
        "tasks.json",
        JSON.stringify(tasks, null, 2)
    );

    res.json({
        message: "Task Added"
    });

});


// DELETE TASK

app.delete("/tasks/:id", (req, res) => {

    let tasks = JSON.parse(
        fs.readFileSync("tasks.json")
    );

    tasks = tasks.filter(
        task =>
            task.id != req.params.id
    );

    fs.writeFileSync(
        "tasks.json",
        JSON.stringify(tasks, null, 2)
    );

    res.json({
        message: "Deleted"
    });

});


// UPDATE TASK STATUS

app.put("/tasks/:id", (req, res) => {

    let tasks = JSON.parse(
        fs.readFileSync("tasks.json")
    );

    const index = tasks.findIndex(
        task => task.id == req.params.id
    );

    if (index !== -1) {

        tasks[index].status =
            req.body.status;

        fs.writeFileSync(
            "tasks.json",
            JSON.stringify(tasks, null, 2)
        );

        res.json({
            message: "Task Status Updated"
        });

    } else {

        res.status(404).json({
            message: "Task Not Found"
        });

    }

});


// EDIT TASK

app.put("/edit-task/:id", (req, res) => {

    let tasks = JSON.parse(
        fs.readFileSync("tasks.json")
    );

    const index = tasks.findIndex(
        task => task.id == req.params.id
    );

    if (index !== -1) {

        tasks[index].title =
            req.body.title;

        tasks[index].description =
            req.body.description;

        tasks[index].priority =
            req.body.priority;

        tasks[index].dueDate =
            req.body.dueDate;

        fs.writeFileSync(
            "tasks.json",
            JSON.stringify(tasks, null, 2)
        );

        res.json({
            message: "Task Updated Successfully"
        });

    } else {

        res.status(404).json({
            message: "Task Not Found"
        });

    }

});


app.listen(5000, () => {

    console.log(
        "Server Running On Port 5000"
    );

});