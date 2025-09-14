const express = require('express')
const app = express()
const multer = require('multer')
const path = require('path')

app.set('view engine', 'ejs')
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads')
    },
    filename: (req, file, cb) => {
        const newfileName = Date.now() + path.extname(file.originalname)
        cb(null, newfileName)
    }
})
// (file.mimetype.startsWith('image/'))
const fileFilter = (req, file, cb) => {
    if (file.fieldname === 'userfile') {
        if (file.mimetype == 'image/jpeg' || file.mimetype == 'image/png') {
            cb(null, true)
        } else {
            cb(new Error('upload image only'), false)
        }
    } else if (file.fieldname === 'userdocuments') {
        if (file.mimetype == 'application/pdf') {
            cb(null, true)
        } else {
            cb(new Error('upload pdf file only'), false)
        }
    } else {
        cb(new Error('unknown file '), false)
    }

}
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 3
    },
    fileFilter: fileFilter
})
app.get('/', (req, res) => {
    res.render('myform')
})

// app.post('/submitform', upload.array('userfile', 3), (req, res) => {
//     if (!req.files || req.files.length === 0) {
//         return res.status(400).send(`file not uploaded`)
//     }
//     // res.send(req.file)
//     res.send(req.file.filename)
// })

//multiple file uploded
app.post('/submitform', upload.fields([
    { name: 'userfile', maxCount: 1 },
    { name: 'userdocuments', maxCount: 3 }
]), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).send(`file not uploaded`)
    }
    // res.send(req.file)
    res.send(req.files)
})

app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code == 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).send(`Error: to many file uploaded`)
        }
        return res.status(400).send(`multer Error${error.message}: ${error.code}`)
    } else if (error) {
        return res.status(500).send(`something went wrong${error.message}`)
    }
    next()
})

app.listen(3000, () => {
    console.log('server is on 3000');
})