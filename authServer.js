// to export the variables in the .env file
require('dotenv').config()
const express = require('express')
const jwt = require('jsonwebtoken')
const app = express()

app.use(express.json())

let refreshTokens = []

app.post('/token', (req,res)=> {
    const refreshToken = req.body.token
    if (refreshToken === null){return res.sendStatus(401)}
    if (!refreshTokens.includes(refreshToken)) {
        return res.sendStatus(403)
    }
    jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET, (err, user)=>{
        if (err) {
            return res.sendStatus(403)
        }
        // console.log("USER", user) USER { name: 'Jim', iat: 1766688728 }
        const accessToken = generateAccessToken({ name: user.name})
        res.json({accessToken: accessToken})
    })
    
})

app.post('/login', (req,res) => {
    const username = req.body.username
    const user = { name: username}

    // serialise the user object. In order to serialise it we need some sort of access key which can be set
    // in the .env file

    const accessToken = generateAccessToken(user)
    const refreshToken = jwt.sign(user, process.env.REFRESH_TOKEN_SECRET)
    refreshTokens.push(refreshToken)
    res.json({ accessToken: accessToken, refreshToken: refreshToken })
    // now whenever a user tries to login, an access token will be returned. The access token will have
    // user information saved inside of it
})

function generateAccessToken(user) {
    return jwt.sign(user, process.env.ACCESS_TOKEN_SECRET, {expiresIn: '15s'})
}
app.listen(4000)