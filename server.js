if(process.env.NODE_ENV!=='production'){
  require('dotenv').config({quiet:true})
}
const app=require('./app')
const connection=require('./config/db')
const port=Number(process.env.PORT) || 3001

function validateEnv(){
  const required=['MONGODBURL','JWTSECRET']
  const missing=required.filter((key)=>!process.env[key] || !process.env[key].trim())
  if(missing.length){
    throw new Error(`missing environment variables: ${missing.join(', ')}`)
  }
  connection.validateMongoUri(process.env.MONGODBURL)
}

async function startServer(){
  try{
    validateEnv()
    // Connect to the db first, then start accepting requests
    await connection()
    app.listen(port,'0.0.0.0',()=>{
      console.log(`server is running on ${port}`)
    })
  }catch(error){
    console.error('Server startup failed:',error.message)
    process.exit(1)
  }
}

startServer()
