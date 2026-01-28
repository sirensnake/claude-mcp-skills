# Documentation Generator - MCP Server

Création automatique de documentation technique standardisée.

## 🎯 Fonctionnalités

### 1. README.md
- Badges automatiques
- Structure professionnelle
- Sections standardisées

**Exemple :**
```
Crée README pour "awesome-app" type application avec features X, Y, Z
```

### 2. Documentation API
- Style OpenAPI/Swagger
- Endpoints structurés
- Exemples requêtes/réponses

**Exemple :**
```
Génère docs API "User Management" avec endpoints /users, /auth
```

### 3. CHANGELOG.md
- Format Keep a Changelog
- Catégories : Added, Changed, Fixed, Removed

**Exemple :**
```
Génère changelog version 1.2.0 avec ajouts et corrections
```

## 📦 Installation
```bash
cd documentation-generator
npm install
npm run build
```

## 🚀 Usage
```json
{
  "documentation-generator": {
    "command": "/usr/bin/node",
    "args": ["/path/to/documentation-generator/build/index.js"],
    "env": {
      "OUTPUT_DIR": "/home/user/Projects/docs"
    }
  }
}
```
