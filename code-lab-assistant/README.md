# Code Lab Assistant - MCP Server

Génération de code Next.js 14 (App Router) avec TypeScript et best practices.

## 🎯 Fonctionnalités

### 1. Composants Next.js
- Pages (App Router)
- Layouts
- Client Components (avec hooks)
- Server Components (async)

**Exemple :**
```
Génère un composant Next.js client nommé "UserProfile" avec form-validation
```

### 2. Schémas Prisma
- Modèles PostgreSQL
- Relations automatiques
- Support authentification

**Exemple :**
```
Génère schéma Prisma avec modèles User, Post, Comment et relations
```

### 3. Routes API
- Méthodes HTTP (GET, POST, PUT, DELETE)
- Validation Zod
- Middleware authentification

**Exemple :**
```
Crée route API /api/users avec méthodes GET et POST, incluant auth
```

## 📦 Installation
```bash
cd code-lab-assistant
npm install
npm run build
```

## 🔒 Sécurité

- ✅ Génération code sécurisé
- ✅ Validation entrées
- ✅ Pas d'exécution runtime

## 🚀 Usage
```json
{
  "code-lab-assistant": {
    "command": "/usr/bin/node",
    "args": ["/path/to/code-lab-assistant/build/index.js"],
    "env": {
      "OUTPUT_DIR": "/home/user/Projects"
    }
  }
}
```
