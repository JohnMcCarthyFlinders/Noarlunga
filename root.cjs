const fs=require('node:fs')
fs.writeFileSync('index.html',fs.readFileSync('dist/index.html','utf8').replace('<title>','<base href="./dist/"><title>'))
