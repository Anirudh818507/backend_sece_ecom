const mongoose=require('mongoose')
const connection=require('../config/db')

describe('MongoDB URI validation',()=>{
  test('rejects missing or empty MONGODBURL',()=>{
    expect(()=>connection.validateMongoUri(undefined,'production')).toThrow(/required/i)
    expect(()=>connection.validateMongoUri('   ','production')).toThrow(/required/i)
  })

  test('rejects non-MongoDB URI schemes',()=>{
    expect(()=>connection.validateMongoUri('http://example.com','production')).toThrow(/mongodb:\/\//i)
  })

  test.each([
    'mongodb://127.0.0.1:27017/backendsece',
    'mongodb://localhost:27017/backendsece',
    'mongodb://user:pass@localhost:27017/backendsece?authSource=admin',
    'mongodb://[::1]:27017/backendsece',
  ])('rejects loopback URI %s in production',(uri)=>{
    expect(()=>connection.validateMongoUri(uri,'production')).toThrow(/Atlas/i)
  })

  test('allows localhost URI in non-production environments',()=>{
    expect(connection.validateMongoUri('mongodb://127.0.0.1:27017/backendsece','development'))
      .toBe('mongodb://127.0.0.1:27017/backendsece')
  })

  test('accepts and trims MongoDB Atlas URI in production',()=>{
    const atlasUri='mongodb+srv://user:pass@cluster0.example.mongodb.net/backendsece?retryWrites=true&w=majority'
    expect(connection.validateMongoUri(`  ${atlasUri}  `,'production')).toBe(atlasUri)
  })

  test('connects using process.env.MONGODBURL',async ()=>{
    const originalUrl=process.env.MONGODBURL
    const connectSpy=jest.spyOn(mongoose,'connect').mockResolvedValueOnce({})
    const logSpy=jest.spyOn(console,'log').mockImplementation(()=>{})
    process.env.MONGODBURL='mongodb+srv://user:pass@cluster0.example.mongodb.net/backendsece'

    try{
      await connection()
      expect(connectSpy).toHaveBeenCalledWith('mongodb+srv://user:pass@cluster0.example.mongodb.net/backendsece')
    }finally{
      process.env.MONGODBURL=originalUrl
      connectSpy.mockRestore()
      logSpy.mockRestore()
    }
  })
})
