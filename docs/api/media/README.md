# Next.js Starter Documentation

Welcome to the Next.js Starter project documentation! This project is a comprehensive web application built with Next.js, featuring authentication, role-based access control, internationalization, and a modern dashboard interface.

## 📚 Documentation Sections

### 🔗 [API Documentation](./api/index.html)

Automatically generated documentation for all TypeScript interfaces, types, and API functions.

**Includes:**

- **Authentication Types** - User, Role, Permission interfaces
- **API Functions** - User and Role management functions
- **Utility Types** - Filter, Error handling, and form types
- **Component Props** - React component interface definitions

### 🏗️ Project Architecture

#### Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Material-UI
- **Authentication**: NextAuth.js
- **Internationalization**: react-i18next
- **Forms**: React Hook Form
- **HTTP Client**: Axios
- **Error Tracking**: Bugsnag

#### Key Features

- 🔐 **Role-Based Access Control** - Secure user and role management
- 🌐 **Internationalization** - Multi-language support (English, Serbian)
- 📱 **Responsive Design** - Mobile-first approach with Material-UI
- 🎨 **Modern UI** - Clean, professional dashboard interface
- 🔄 **Real-time Updates** - Session management and data synchronization

### 📁 Project Structure

```
nextjs-starter/
├── app/                    # Next.js App Router
│   ├── (dashboard)/        # Protected dashboard routes
│   ├── api/               # API routes (NextAuth)
│   ├── utilis/            # Utility functions and API clients
│   └── layout.tsx         # Root layout
├── components/            # Reusable React components
│   ├── auth/             # Authentication components
│   ├── Dashboard/        # Dashboard-specific components
│   ├── FormFields/       # Form input components
│   ├── Forms/            # Form components
│   └── ...               # Other component categories
├── public/               # Static assets
│   ├── locales/          # Translation files
│   └── images/           # Image assets
└── types.ts              # Global TypeScript types
```

### 🚀 Getting Started

1. **Install Dependencies**

   ```bash
   npm install
   ```

2. **Environment Setup**

   ```bash
   cp .env.example .env
   # Configure your environment variables
   ```

3. **Development Server**

   ```bash
   npm run dev
   ```

4. **Generate Documentation**
   ```bash
   npm run docs:generate    # Generate static docs
   npm run docs:serve       # Serve docs locally
   npm run docs:watch       # Watch mode for development
   ```

### 🔧 Development Workflow

#### Adding New Features

1. Create TypeScript interfaces in `types.ts`
2. Add API functions in `app/utilis/api/`
3. Create React components in `components/`
4. Add JSDoc comments for automatic documentation
5. Update translations in `public/locales/`

#### Code Standards

- Use TypeScript for all new code
- Add JSDoc comments for public APIs
- Follow the existing component structure
- Use Material-UI components for consistency
- Implement proper error handling

### 📖 API Reference

The API documentation is automatically generated from your TypeScript code. Key sections include:

- **Authentication** - User and role management
- **API Functions** - Backend communication
- **Types** - Data structures and interfaces
- **Components** - React component props

### 🌐 Internationalization

The project supports multiple languages through `react-i18next`:

- **English** (`en.json`) - Default language
- **Serbian** (`sr.json`) - Additional language

Translation files are located in `public/locales/`.

### 🔐 Authentication & Authorization

The project uses NextAuth.js with role-based access control:

- **User Management** - CRUD operations for users
- **Role Management** - Permission-based roles
- **Protected Routes** - Automatic route protection
- **Session Management** - Secure session handling

### 🎨 UI/UX Guidelines

- **Material-UI** - Primary component library
- **Tailwind CSS** - Utility-first styling
- **Responsive Design** - Mobile-first approach
- **Accessibility** - WCAG compliance
- **Dark/Light Themes** - Theme switching support

### 📝 Contributing

1. Follow the existing code structure
2. Add comprehensive JSDoc comments
3. Update documentation when adding new features
4. Test your changes thoroughly
5. Follow the established naming conventions

### 🔍 Troubleshooting

Common issues and solutions:

- **TypeScript Errors** - Check `types.ts` for missing interfaces
- **Authentication Issues** - Verify NextAuth configuration
- **Styling Problems** - Ensure Material-UI theme is properly configured
- **Build Errors** - Check for missing dependencies

### 📞 Support

For questions or issues:

1. Check the [API Documentation](./api/index.html)
2. Review the project structure
3. Check existing implementations
4. Create an issue with detailed information

---

**Last Updated**: Generated automatically with TypeDoc
**Version**: 0.1.0
