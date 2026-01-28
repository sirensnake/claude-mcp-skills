# Education Content Generator - MCP Server

Génération de contenu pédagogique pour certifications IT (CompTIA A+, Security+, Network+, CISSP).

## 🎯 Fonctionnalités

### 1. Génération Flashcards
- **Formats** : Anki (.txt import) ou Markdown
- **Certifications** : CompTIA A+, Security+, Network+, CISSP
- **Spaced Repetition** : Intervalles calculés automatiquement

**Exemple :**
```
Génère 10 flashcards niveau intermediate sur "TCP/IP three-way handshake" 
pour CompTIA Network+ au format Anki
```

### 2. Quiz Interactifs
- QCM avec distracteurs pertinents
- Explications détaillées par question
- Jusqu'à 50 questions par quiz

**Exemple :**
```
Crée un quiz de 15 questions difficulté mixte sur "Active Directory" 
avec explications détaillées
```

### 3. Mind Maps
- Génération code Mermaid
- Export PNG (via mermaid-cli)
- Profondeur configurable (max 5 niveaux)

**Exemple :**
```
Génère une mind map profondeur 4 sur "OSI Model"
```

## 📦 Installation
```bash
cd education-content-generator
npm install
npm run build
```

## 🔒 Sécurité

- ✅ Aucun accès réseau
- ✅ Filesystem limité à `~/Documents/study-materials`
- ✅ Validation stricte des entrées
- ✅ Pas d'exécution code arbitraire

## 🚀 Usage

Configurer dans `~/.config/Claude/claude_desktop_config.json` :
```json
{
  "education-content-generator": {
    "command": "/usr/bin/node",
    "args": [
      "/path/to/education-content-generator/build/index.js"
    ],
    "env": {
      "OUTPUT_DIR": "/home/user/Documents/study-materials"
    }
  }
}
```

## 📊 Roadmap

### v1.1
- [ ] Templates spécifiques certifications (JSON)
- [ ] Algorithme SM-2 complet
- [ ] Export Anki .apkg natif

### v1.2
- [ ] Intégration RAG questions réelles
- [ ] Statistiques progression
- [ ] Mode exam simulation
