import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import hash from '@adonisjs/core/services/hash'
import { createUserValidator } from '#validators/user'

export default class UsersController {
  /**
   * Display a list of resource
   */
  async index({}: HttpContext) {const users = await User.all()
    return users}

  /**
   * Display form to create a new record (signup form)
   */
  async create({ view }: HttpContext) {
    return view.render('pages/users/signup')
  }

  /**
   * Display login form
   */
  async loginForm({ view }: HttpContext) {
    return view.render('pages/users/login')
  }

  /**
   * Handle form submission for the create action (signup process)
   */
  async store({ request, response, session }: HttpContext) {
    try {
      // Validar dados do formulário
      const payload = await request.validateUsing(createUserValidator)
      const { fullName, email, password } = payload

      // Verificar se o email já existe
      const existingUser = await User.findBy('email', email)
      if (existingUser) {
        session.flash('error', 'Este email já está em uso.')
        return response.redirect().back()
      }

      // Criar novo usuário
      const user = new User()
      user.fullName = fullName
      user.email = email
      user.password = password // O hash será aplicado automaticamente pelo modelo

      await user.save()

      session.flash('success', 'Conta criada com sucesso! Faça login para continuar.')
      return response.redirect('/login')
    } catch (error) {
      // Se houver erro de validação, redirecionar de volta com os erros
      session.flash('error', 'Por favor, verifique os dados informados.')
      return response.redirect().back()
    }
  }

  async login({ request, response, session }: HttpContext) {
    const { email, password } = request.all()
    
    // Verificar se email e senha foram fornecidos
    if (!email || !password) {
      session.flash('error', 'Email e senha são obrigatórios.')
      return response.redirect().back()
    }

    const user = await User.findBy('email', email)
    if (!user) {
      session.flash('error', 'Email ou senha incorretos.')
      return response.redirect().back()
    }

    // Verificar se a senha está correta
    const isPasswordValid = await hash.verify(user.password, password)
    if (!isPasswordValid) {
      session.flash('error', 'Email ou senha incorretos.')
      return response.redirect().back()
    }

    // Autenticar o usuário na sessão
    session.put('user', {
      id: user.id,
      email: user.email,
      fullName: user.fullName
    })

    session.flash('success', `Bem-vindo, ${user.fullName}!`)
    return response.redirect().toRoute('products.index')
  }

  async logout({ response, session }: HttpContext) {
    session.forget('user')
    session.flash('success', 'Logout realizado com sucesso!')
    return response.redirect().toRoute('home')
  }

  /**
   * Show individual record
   */
  async show({}: HttpContext) {}

  /**
   * Edit individual record
   */
  async edit({}: HttpContext) {}

  /**
   * Handle form submission for the edit action
   */
  async update({}: HttpContext) {}

  /**
   * Delete record
   */
  async destroy({}: HttpContext) {}
}