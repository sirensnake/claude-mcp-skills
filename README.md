# Claude MCP Skills Portfolio

Collection de MCP Servers personnalisés pour Claude Desktop, optimisés pour la préparation de certifications IT et le développement professionnel.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20.20-green)](https://nodejs.org/)

## 🎯 Objectifs

Développer des outils MCP performants pour :
- 🎓 **Préparation certifications IT** (CompTIA A+, Security+, Network+, CISSP)
- 💻 **Développement Next.js/PostgreSQL** efficace
- 📚 **Documentation technique** professionnelle

---

## 📦 MCP Servers Inclus

### 1. Education Content Generator

Génération de contenu pédagogique pour certifications IT.

**Outils disponibles :**
- `generate_flashcards` - Flashcards Anki/Markdown avec spaced repetition
- `generate_quiz` - Quiz interactifs avec explications détaillées
- `generate_mindmap` - Mind maps Mermaid pour révisions visuelles

**Cas d'usage :**
```
Génère 10 flashcards niveau intermediate sur "TCP/IP three-way handshake" 
pour CompTIA Network+ au format Anki
```

**Sortie :** `~/Documents/study-materials/flashcards/`

---

### 2. Code Lab Assistant

Génération de code Next.js 14 (App Router) avec best practices.

**Outils disponibles :**
- `generate_nextjs_component` - Composants pages/layouts/clients/serveurs
- `generate_prisma_schema` - Schémas Prisma avec relations
- `generate_api_route` - Routes API avec validation Zod

**Cas d'usage :**
```
Génère un composant Next.js client nommé "UserProfile" avec form-validation
```

**Sortie :** `~/Projects/components/`

---

### 3. Documentation Generator

Création automatique de documentation technique standardisée.

**Outils disponibles :**
- `generate_readme` - README.md avec badges et structure complète
- `generate_api_docs` - Documentation API style OpenAPI
- `generate_changelog` - CHANGELOG.md format Keep a Changelog

**Cas d'usage :**
```
Crée un README pour mon projet "awesome-app" de type application
```

**Sortie :** `~/Projects/docs/`

---

## 🚀 Installation

### Prérequis

- **Node.js** ≥ 20.20.0
- **Claude Desktop** installé
- **Git** pour cloner le repository

### Installation rapide
```bash
# 1. Cloner le repository
git clone https://github.com/votre-username/claude-mcp-skills.git
cd claude-mcp-skills

# 2. Installer les dépendances pour chaque skill
cd education-content-generator && npm install && npm run build && cd ..
cd code-lab-assistant && npm install && npm run build && cd ..
cd documentation-generator && npm install && npm run build && cd ..

# 3. Configurer Claude Desktop
nano ~/.config/Claude/claude_desktop_config.json
```

**Ajouter dans `mcpServers` :**
```json
{
  "education-content-generator": {
    "command": "/usr/bin/node",
    "args": [
      "/home/VOTRE_USER/claude-mcp-skills/education-content-generator/build/index.js"
    ],
    "env": {
      "OUTPUT_DIR": "/home/VOTRE_USER/Documents/study-materials"
    }
  },
  "code-lab-assistant": {
    "command": "/usr/bin/node",
    "args": [
      "/home/VOTRE_USER/claude-mcp-skills/code-lab-assistant/build/index.js"
    ],
    "env": {
      "OUTPUT_DIR": "/home/VOTRE_USER/Projects"
    }
  },
  "documentation-generator": {
    "command": "/usr/bin/node",
    "args": [
      "/home/VOTRE_USER/claude-mcp-skills/documentation-generator/build/index.js"
    ],
    "env": {
      "OUTPUT_DIR": "/home/VOTRE_USER/Projects/docs"
    }
  }
}
```

**4. Redémarrer Claude Desktop**
```bash
pkill -9 claude
claude-desktop &
```

---

## 🏗️ Architecture
```
claude-mcp-skills/
├── education-content-generator/
│   ├── src/
│   │   └── index.ts              # MCP Server principal
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
├── code-lab-assistant/
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   └── README.md
├── documentation-generator/
│   ├── src/
│   │   └── index.ts
│   ├── package.json
│   └── README.md
├── docs/
│   ├── architecture/             # Diagrammes MCP
│   ├── security/                 # Audits sécurité
│   └── usage/                    # Guides utilisateur
└── README.md
```

**Voir [docs/architecture/MCP_OVERVIEW.md](docs/architecture/MCP_OVERVIEW.md)** pour détails techniques.

---

## 🔒 Sécurité

Tous les MCP servers ont été audités selon les critères suivants :
- ✅ Aucun accès réseau non autorisé
- ✅ Filesystem limité aux répertoires configurés
- ✅ Pas d'exécution de code arbitraire
- ✅ Validation stricte des entrées
- ✅ Dépendances auditées (`npm audit`)

**Rapports complets :** [docs/security/](docs/security/)

---

## 📊 Tests et Validation

### Tests unitaires
```bash
# Education Content Generator
cd education-content-generator
npm test

# Code Lab Assistant
cd code-lab-assistant
npm test

# Documentation Generator
cd documentation-generator
npm test
```

### Tests d'intégration avec Claude Desktop

Voir [docs/usage/TESTING.md](docs/usage/TESTING.md) pour scénarios de test complets.

---

## 🗺️ Roadmap

### v1.1 (Février 2025)
- [ ] Templates spécifiques certifications (JSON)
- [ ] Algorithme SM-2 complet (spaced repetition)
- [ ] Export Anki .apkg natif
- [ ] Validation Zod pour routes API

### v1.2 (Mars 2025)
- [ ] Intégration RAG pour questions réelles examens
- [ ] Statistiques progression (tracking révisions)
- [ ] Composants shadcn/ui Next.js
- [ ] Documentation OpenAPI complète

### v2.0 (Long terme)
- [ ] Agent IA personnalisation contenu
- [ ] Base de données 1000+ questions par certification
- [ ] Dashboard web statistiques
- [ ] CI/CD avec GitHub Actions

---

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. **Fork** le projet
2. **Créer une branche** (`git checkout -b feature/AmazingFeature`)
3. **Commit** vos changements (`git commit -m 'Add AmazingFeature'`)
4. **Push** vers la branche (`git push origin feature/AmazingFeature`)
5. **Ouvrir une Pull Request**

**Guidelines :** [CONTRIBUTING.md](CONTRIBUTING.md)

---

## 📚 Ressources

### MCP Protocol
- [MCP SDK Documentation](https://modelcontextprotocol.io/docs)
- [Claude Desktop Config Guide](https://docs.anthropic.com/claude/docs/desktop-app)
- [TypeScript MCP Examples](https://github.com/modelcontextprotocol/typescript-sdk/tree/main/examples)

### Certifications IT
- [CompTIA Exam Objectives](https://www.comptia.org/certifications)
- [CISSP Official Study Guide](https://www.isc2.org/Certifications/CISSP)
- [ANSSI Référentiels](https://www.ssi.gouv.fr/)

### Next.js / React
- [Next.js 14 Documentation](https://nextjs.org/docs)
- [Prisma Best Practices](https://www.prisma.io/docs/guides)
- [shadcn/ui Components](https://ui.shadcn.com/)

---

## 📝 Changelog

Voir [CHANGELOG.md](CHANGELOG.md) pour l'historique des versions.

---

## 👤 Auteur

**Guillaume** - Technicien d'Assistance en Informatique
- 🎓 TAI (RNCP 37681) - STUDI
- 🎯 CompTIA A+/Security+ Candidate
- 💼 Cybersecurity Enthusiast
- 🌍 Pays de la Loire / Occitanie

---

## 📄 Licence

Ce projet est sous licence **MIT** - voir [LICENSE](LICENSE) pour détails.

---

## 🙏 Remerciements

- **Anthropic** pour Claude Desktop et le MCP Protocol
- **Communauté MCP** pour les exemples et best practices
- **CompTIA / (ISC)²** pour les référentiels de certification

---

## 📧 Contact

Pour questions ou suggestions :
- **Issues GitHub** : [Ouvrir une issue](https://github.com/votre-username/claude-mcp-skills/issues)
- **Discussions** : [GitHub Discussions](https://github.com/votre-username/claude-mcp-skills/discussions)

---

⭐ **Si ce projet vous aide dans vos révisions ou votre développement, n'hésitez pas à mettre une étoile !**
