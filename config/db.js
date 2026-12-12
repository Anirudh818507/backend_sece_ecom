const mongoose=require('mongoose')
const dns=require('dns')

const LOCAL_MONGO_HOST_RE=/(^|[/@,])(localhost|127\.0\.0\.1|\[?::1\]?)(?=[:/,]|$)/i

/**
 * Validates the MongoDB connection URI and rejects loopback hosts in production.
 */
function validateMongoUri(rawUri, nodeEnv = process.env.NODE_ENV){
    const uri=typeof rawUri==='string' ? rawUri.trim() : ''
    if(!uri){
        throw new Error('MONGODBURL environment variable is required')
    }
    if(!/^mongodb(\+srv)?:\/\//i.test(uri)){
        throw new Error('MONGODBURL must start with "mongodb://" or "mongodb+srv://"')
    }
    if(nodeEnv==='production'){
        const afterScheme=uri.replace(/^mongodb(\+srv)?:\/\//i,'')
        const authority=afterScheme.split('/')[0].split('?')[0]
        const hostPart=authority.includes('@') ? authority.split('@').pop() : authority
        if(LOCAL_MONGO_HOST_RE.test(hostPart)){
            throw new Error(
                'MONGODBURL cannot point to localhost/127.0.0.1/::1 in production; set it to your MongoDB Atlas connection string'
            )
        }
    }
    return uri
}

// Keep custom DNS resolvers for local networks with broken SRV lookups; use platform DNS in production.
if(process.env.NODE_ENV!=='production'){
    dns.setServers(['8.8.8.8','8.8.4.4'])
}

/**
 * Connects to MongoDB using process.env.MONGODBURL.
 */
let connection=async()=>{
    try {
          const mongoUri=validateMongoUri(process.env.MONGODBURL)
          await mongoose.connect(mongoUri)
          console.log("db connected")
    } catch (error) {
        console.error('Database connection failed:',error.message)
        process.exit(1)
    }
}

connection.validateMongoUri=validateMongoUri

module.exports=connection