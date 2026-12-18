# Education Content Generator - MCP Server

Serveur MCP de génération de contenu de révision pour la certification **CompTIA A+ V15 (220-1201 / 220-1202)**.

Version actuelle : **2.3.0** — 68 flashcards couvrant les 9 domaines de l'examen.

## 🎯 Fonctionnalités

| Outil | État | Description |
|---|---|---|
| `generate_flashcards` | ✅ Opérationnel | Flashcards issues d'une bibliothèque intégrée, filtrables par niveau, export Markdown ou Anki |
| `list_topics` | ✅ Opérationnel | Sujets disponibles, nombre de cartes par niveau, domaine V15 associé |
| `generate_quiz` | 🚧 En développement | Génère pour l'instant un modèle de quiz vide |
| `generate_mindmap` | 🚧 En développement | Génère pour l'instant un squelette Mermaid générique |

### Flashcards

- **Formats** : Markdown (avec domaine V15 et conseils de révision) ou Anki (`.txt` à importer)
- **Niveaux** : `beginner`, `intermediate`, `advanced` ou `all`
- **Maximum** : 50 cartes par génération

**Exemple :**
```
Génère les flashcards hardware niveau intermediate au format Anki
```

## 📚 Bibliothèque (alignée sur les objectifs V15)

| Sujet (`topic`) | Domaine d'examen | Cartes |
|---|---|---|
| `mobile` | 220-1201 · 1.0 Mobile Devices | 3 |
| `tcp/ip` | 220-1201 · 2.0 Networking | 15 |
| `hardware` | 220-1201 · 3.0 Hardware | 15 |
| `virtualization` | 220-1201 · 4.0 Virtualization & Cloud Computing | 8 |
| `troubleshooting` | 220-1201 · 5.0 / 220-1202 · 3.0 Troubleshooting | 5 |
| `os` | 220-1202 · 1.0 Operating Systems | 8 |
| `security` | 220-1202 · 2.0 Security | 6 |
| `procedures` | 220-1202 · 4.0 Operational Procedures | 8 |
| **Total** | **9 domaines couverts** | **68** |

## 📦 Installation

```bash
cd education-content-generator
npm install
npm run build
```

## 🚀 Usage

Configurer dans `~/.config/Claude/claude_desktop_config.json` :
```json
{
  "mcpServers": {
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
}
```

Pour Claude Code (portée utilisateur) :
```bash
claude mcp add education-content-generator -s user \
  -e OUTPUT_DIR=/home/user/Documents/study-materials \
  -- /usr/bin/node /path/to/education-content-generator/build/index.js
```

## 🔒 Sécurité

- ✅ Aucun accès réseau
- ✅ Écriture limitée au dossier `OUTPUT_DIR` (par défaut `~/Documents/study-materials`)
- ✅ Validation des entrées (longueur du sujet, nombre de cartes plafonné à 50)
- ✅ Aucune exécution de code arbitraire

## 📝 Historique des versions

### v2.3.0
- Nouveaux sujets `virtualization` (8 cartes) et `procedures` (8 cartes) : les 9 domaines V15 sont couverts
- 9 cartes Hardware ajoutées (RAID, USB, connecteurs vidéo, impression laser, alimentation, CPU, câbles, HDD, UEFI)
- Carte SMTP corrigée : port 465 en TLS implicite, préféré par la RFC 8314

### v2.2.0
- Alignement sur CompTIA A+ V15 : références 220-1101 / 220-1102 remplacées par 220-1201 / 220-1202
- Chaque sujet est associé à son domaine d'examen V15 (`list_topics`, réponses, export Markdown)

## 📊 Roadmap

- [ ] Quiz QCM réels avec explications (`generate_quiz`)
- [ ] Mind maps construites à partir de la bibliothèque (`generate_mindmap`)
- [ ] Enrichir les sujets `mobile`, `security` et `troubleshooting`
- [ ] Algorithme de répétition espacée SM-2 complet
- [ ] Export Anki `.apkg` natif
- [ ] Statistiques de progression
