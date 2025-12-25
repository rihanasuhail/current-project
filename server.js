// to export the variables in the .env file
require('dotenv').config()
const express = require('express')
const jwt = require('jsonwebtoken')
const app = express()

app.use(express.json())

const posts = [
    {
        username: "Jim",
        title: "Post 1"
    },
    {
        username: "Pam",
        title: "Post 2"
    }
]

app.get('/posts', authorizeToken, (req, res) => {
    // we will only get the post for the logged in user
    return (res.json(posts.filter(post => req.user.name === post.username)))
})

// authorizeToken is the middleware
function authorizeToken(req, res, next) {
    const authHeader = req.headers['authorization']
    const bearerToken = authHeader && authHeader.split(' ')[1]
    if (bearerToken === null) {
        res.sendStatus(401)
    }

    jwt.verify(bearerToken, process.env.ACCESS_TOKEN_SECRET, (err, user)=> {
        if (err) {
            return res.sendStatus(404)
        }
        // here we are sending the user
        req.user = user
        next()
    })
}
app.listen(3000)