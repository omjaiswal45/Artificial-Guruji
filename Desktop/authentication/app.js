const express = require("express");
const app = express();
const userModel = require("./models/user");
const cookieParser = require("cookie-parser");
const path = require("path");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
app.use(cookieParser());
app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.render("index");
});

app.post("/create", async (req, res) => {
  bcrypt.genSalt(10, async (err, salt) => {
    bcrypt.hash(req.body.password, salt, async (err, hash) => {
      const createuser = await userModel.create({
        username: req.body.username,
        password: hash,
        email: req.body.email,
        age: req.body.age,
      });
      let token = jwt.sign({email:req.body.email}, "sssffffhhh");
      res.cookie("token", token);
      res.redirect("/login");
    });
  });
});


app.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.send('Logged out');
})

app.get('/login', async (req, res) => {
  res.render('login')
})

app.post('/login', async (req, res) => {
  const user = await userModel.findOne({email: req.body.email});
  if(!user) {
    return res.status(400).send('User not found');
  }
  bcrypt.compare(req.body.password, user.password , (err, isMatch) => {
    if(!isMatch) res.status(400).send('Password is incorrect');
    else res.status(200).send('Logged in');
  }); 
})
app.listen(3000);
