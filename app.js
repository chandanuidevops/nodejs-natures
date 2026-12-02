const express = require('express')
const app = express();
app.use(express.json())
const userRouter = require('./routes/userRouter')
app.get('/',(req,res)=>{

    res.status(200).json({
        data:'app get request'
    })
});
app.use('/api/v1/users',userRouter)

module.exports =app