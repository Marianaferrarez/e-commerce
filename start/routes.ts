/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/
import router from '@adonisjs/core/services/router'
import ProductsController from '../app/controllers/products_controller.js'
import UsersController from '#controllers/users_controller'

router.resource('products', ProductsController)
router.resource('users', UsersController)

// Rotas de autenticação
router.get('/signup', [UsersController, 'create']).as('signup')
router.post('/signup', [UsersController, 'store']).as('signup.store')
router.get('/login', [UsersController, 'loginForm']).as('login')
router.post('/login', [UsersController, 'login']).as('login.store')
router.post('/logout', [UsersController, 'logout']).as('logout')

// Rotas para visualizar arquivos (apenas para desenvolvimento)
router.get('/tmp/db', async ({ response }) => {
  const fs = await import('fs')
  const path = await import('path')
  const dbPath = path.join(process.cwd(), 'tmp', 'db.sqlite3')
  
  if (fs.existsSync(dbPath)) {
    return response.download(dbPath)
  } else {
    return response.notFound('Banco de dados não encontrado')
  }
})

router.get('/tmp/images', async ({ view }) => {
  const fs = await import('fs')
  const path = await import('path')
  const imagesPath = path.join(process.cwd(), 'tmp')
  
  let files: string[] = []
  if (fs.existsSync(imagesPath)) {
    files = fs.readdirSync(imagesPath).filter((file: string) => 
      /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
    )
  }
  
  return view.render('pages/tmp/images', { files })
})

router.get('/tmp/images/:filename', async ({ params, response }) => {
  const fs = await import('fs')
  const path = await import('path')
  const filePath = path.join(process.cwd(), 'tmp', params.filename)
  
  if (fs.existsSync(filePath)) {
    return response.download(filePath)
  } else {
    return response.notFound('Arquivo não encontrado')
  }
})

router.get('/tmp/files', async ({ view }) => {
  const fs = await import('fs')
  const path = await import('path')
  const tmpPath = path.join(process.cwd(), 'tmp')
  
  let files: Array<{
    name: string
    size: number
    isDirectory: boolean
    modified: Date
  }> = []
  
  if (fs.existsSync(tmpPath)) {
    files = fs.readdirSync(tmpPath).map((file: string) => {
      const filePath = path.join(tmpPath, file)
      const stats = fs.statSync(filePath)
      return {
        name: file,
        size: stats.size,
        isDirectory: stats.isDirectory(),
        modified: stats.mtime
      }
    })
  }
  
  return view.render('pages/tmp/files', { files })
})

router.get('/', async ({ view }) => {
  return view.render('pages/home')
}).as('home')
