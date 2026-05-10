# Next.js Starter

A comprehensive Next.js web application featuring authentication, role-based access control, internationalization, and a modern dashboard interface.

## 🚀 Quick Start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Environment setup**

   ```bash
   cp .env.example .env
   # Configure your environment variables
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

## 📚 Documentation

- **[Full Documentation](./docs/README.md)** - Comprehensive project documentation
- **[API Reference](./docs/api/index.html)** - Automatically generated API documentation

## 🏗️ Features

- 🔐 **Authentication** - NextAuth.js with role-based access control
- 🌐 **Internationalization** - Multi-language support (English, Serbian)
- 📱 **Responsive Design** - Material-UI + Tailwind CSS
- 🎨 **Modern UI** - Professional dashboard interface
- 🔄 **Real-time Updates** - Session management and data synchronization

## 🛠️ Development

### Generate Documentation

```bash
npm run docs:generate    # Generate static docs
npm run docs:serve       # Serve docs locally
npm run docs:watch       # Watch mode for development
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run docs:generate` - Generate API documentation
- `npm run docs:serve` - Serve documentation locally

## 📁 Project Structure

```
├── app/                    # Next.js App Router
├── components/            # Reusable React components
├── public/               # Static assets & translations
├── docs/                 # Generated documentation
└── types.ts              # Global TypeScript types
```

For detailed documentation, see [docs/README.md](./docs/README.md).
