#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OUTPUT_DIR = process.env.OUTPUT_DIR || path.join(
  process.env.HOME || "/home/siren_snake",
  "Documents",
  "study-materials"
);

// === BIBLIOTHÈQUE COMPLÈTE COMPTIA A+ ===

interface FlashcardData {
  question: string;
  answer: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  tags: string[];
}

const COMPTIA_A_PLUS_FLASHCARDS: Record<string, FlashcardData[]> = {
  "tcp/ip": [
    {
      question: "Quel est le numéro de port par défaut pour HTTP et quel protocole de transport utilise-t-il ?",
      answer: "**Port : 80**\n**Protocole : TCP**\n\nHTTP (HyperText Transfer Protocol) est utilisé pour la navigation web non sécurisée. L'alternative sécurisée est HTTPS sur le port 443.",
      difficulty: "beginner",
      tags: ["HTTP", "ports", "TCP", "networking"]
    },
    {
      question: "Quelle est la différence entre HTTP (port 80) et HTTPS (port 443) ?",
      answer: "**HTTPS = HTTP + SSL/TLS**\n\n- HTTPS chiffre toutes les données entre client et serveur\n- Authentification du serveur via certificat\n- Obligatoire pour transactions sensibles (banque, e-commerce)\n- Port 443 vs port 80",
      difficulty: "beginner",
      tags: ["HTTPS", "SSL/TLS", "sécurité", "ports"]
    },
    {
      question: "Quel port utilise DNS et quel est son rôle principal ?",
      answer: "**Port : 53** (UDP pour requêtes standard, TCP pour zone transfers)\n\n**Rôle :** Résolution noms de domaine → adresses IP\n\n**Exemple :** www.google.com → 142.250.185.46\n\n**Troubleshooting :** Utiliser `nslookup` ou `dig` pour tester la résolution DNS.",
      difficulty: "beginner",
      tags: ["DNS", "résolution", "ports", "troubleshooting"]
    },
    {
      question: "Quels ports utilise DHCP et quelles informations fournit-il ?",
      answer: "**Ports : 67 (serveur) et 68 (client), protocole UDP**\n\n**Informations fournies automatiquement :**\n- Adresse IP\n- Masque de sous-réseau\n- Passerelle par défaut\n- Serveurs DNS\n\n**Processus DORA :**\n1. **D**iscover - Client cherche serveur\n2. **O**ffer - Serveur propose config\n3. **R**equest - Client accepte\n4. **A**cknowledge - Serveur confirme",
      difficulty: "intermediate",
      tags: ["DHCP", "configuration", "DORA", "networking"]
    },
    {
      question: "Quels sont les deux ports utilisés par FTP et leurs rôles ?",
      answer: "**Port 20 :** Transfert de données (DATA)\n**Port 21 :** Commandes de contrôle (CONTROL)\n**Protocole :** TCP\n\n**Variantes sécurisées :**\n- SFTP (port 22 via SSH)\n- FTPS (port 990, FTP over SSL)",
      difficulty: "intermediate",
      tags: ["FTP", "transfert", "ports", "sécurité"]
    },
    {
      question: "Quel port utilise SSH et pourquoi remplace-t-il Telnet ?",
      answer: "**Port : 22, protocole TCP**\n\n**Avantages SSH vs Telnet (port 23) :**\n- Chiffrement complet (authentification + données)\n- Protection contre man-in-the-middle\n- Tunnel sécurisé pour autres protocoles\n\n**Remplace également :**\n- Telnet → SSH (shell distant)\n- FTP → SFTP (transfert fichiers)\n- RCP → SCP (copie fichiers)",
      difficulty: "intermediate",
      tags: ["SSH", "sécurité", "Telnet", "administration"]
    },
    {
      question: "Quelle est la différence entre POP3 (port 110) et IMAP (port 143) ?",
      answer: "**POP3 (Post Office Protocol v3) - Port 110 :**\n- Télécharge emails et LES SUPPRIME du serveur\n- Usage : client unique, stockage local\n- Simple, moins de bande passante\n\n**IMAP (Internet Message Access Protocol) - Port 143/993 :**\n- Emails RESTENT sur le serveur\n- Synchronisation multi-appareils\n- Gestion dossiers côté serveur\n- Port 993 pour IMAPS (sécurisé)",
      difficulty: "intermediate",
      tags: ["email", "POP3", "IMAP", "protocols"]
    },
    {
      question: "Quel port utilise SMTP et quel est son rôle ?",
      answer: "**Ports :**\n- Port 25 : SMTP standard (souvent bloqué par FAI)\n- Port 587 : Submission avec STARTTLS (très répandu)\n- Port 465 : Submission avec TLS implicite (préféré par la RFC 8314)\n\n**Rôle :** ENVOI d'emails uniquement\n- Client → Serveur\n- Serveur → Serveur\n\n**Ne gère PAS la réception** → Utiliser POP3/IMAP",
      difficulty: "beginner",
      tags: ["SMTP", "email", "ports", "envoi"]
    },
    {
      question: "Pourquoi Telnet (port 23) ne doit JAMAIS être utilisé en production ?",
      answer: "**Problèmes critiques :**\n- AUCUN chiffrement\n- Mots de passe transmis EN CLAIR\n- Vulnérable aux attaques man-in-the-middle\n- Toutes les données lisibles sur le réseau\n\n**Remplacé par :** SSH (port 22)\n\n**Usage actuel acceptable :**\nTests de connectivité réseau uniquement :\n```bash\ntelnet google.com 80\n```",
      difficulty: "beginner",
      tags: ["Telnet", "sécurité", "SSH", "protocols"]
    },
    {
      question: "Quel port utilise RDP et sur quels systèmes ?",
      answer: "**Port : 3389**\n**Protocole :** TCP (+ UDP optionnel Windows 10+)\n\n**Système :** Windows Remote Desktop Protocol\n\n**Sécurité recommandée :**\n- Activer NLA (Network Level Authentication)\n- Utiliser VPN pour accès externe\n- Changer port par défaut si exposé Internet\n- Activer 2FA si possible\n\n**Alternative Linux :** VNC (port 5900)",
      difficulty: "intermediate",
      tags: ["RDP", "Windows", "remote", "3389"]
    },
    {
      question: "Quels ports sont associés au partage de fichiers Windows (SMB) ?",
      answer: "**SMB moderne (recommandé) :**\n- **Port 445** : SMB over TCP (direct, sans NetBIOS)\n\n**Legacy NetBIOS (éviter si possible) :**\n- Port 137 : NetBIOS Name Service (UDP)\n- Port 138 : NetBIOS Datagram Service (UDP)\n- Port 139 : NetBIOS Session Service (TCP)\n\n**Protocole :** SMB/CIFS (Server Message Block)\n**Usage :** Partage fichiers/imprimantes Windows",
      difficulty: "advanced",
      tags: ["SMB", "NetBIOS", "Windows", "445", "partage"]
    },
    {
      question: "Quelles sont les différences clés entre TCP et UDP ?",
      answer: "**TCP (Transmission Control Protocol) :**\n✅ Orienté connexion (3-way handshake)\n✅ Fiable (retransmission paquets perdus)\n✅ Contrôle de flux et congestion\n❌ Plus lent (overhead)\n**Usage :** HTTP, FTP, SSH, Email\n\n**UDP (User Datagram Protocol) :**\n✅ Rapide (pas de connexion)\n✅ Faible latence\n❌ Non fiable (pas de retransmission)\n❌ Pas de contrôle flux\n**Usage :** DNS, DHCP, Streaming, VoIP, Gaming",
      difficulty: "intermediate",
      tags: ["TCP", "UDP", "transport", "protocols"]
    },
    {
      question: "Quel est le rôle de SNMP et quels ports utilise-t-il ?",
      answer: "**SNMP (Simple Network Management Protocol)**\n\n**Ports :**\n- 161 : Agent (écoute)\n- 162 : Manager (traps/alertes)\n- Protocole : UDP\n\n**Rôle :** Supervision et gestion équipements réseau\n- Routeurs, switches, serveurs\n- Collecte métriques (CPU, RAM, bande passante)\n- Alertes automatiques\n\n**Versions :**\n- SNMPv1/v2c : Faible sécurité (community strings en clair)\n- **SNMPv3 : Recommandé** (authentification + chiffrement)",
      difficulty: "advanced",
      tags: ["SNMP", "monitoring", "network", "161"]
    },
    {
      question: "Quels ports utilise LDAP et quel est son usage principal ?",
      answer: "**LDAP (Lightweight Directory Access Protocol)**\n\n**Ports :**\n- 389 : LDAP standard (non chiffré)\n- 636 : LDAPS (LDAP over SSL)\n- 3268 : Global Catalog (Active Directory)\n\n**Usage entreprise :**\n- Annuaire centralisé (Active Directory Windows)\n- Stockage : utilisateurs, groupes, permissions, configuration\n- Authentification unique (SSO)\n- Hiérarchie organisationnelle (OU, DN, CN)",
      difficulty: "advanced",
      tags: ["LDAP", "Active Directory", "389", "annuaire"]
    },
    {
      question: "Un utilisateur ne peut pas naviguer sur Internet mais 'ping 8.8.8.8' fonctionne. Quel protocole vérifier en priorité ?",
      answer: "**Diagnostic :**\n✅ Ping 8.8.8.8 OK → Connectivité IP fonctionnelle\n❌ Navigation web KO → Problème couche application\n\n**Vérifications prioritaires :**\n\n1. **DNS (port 53) - PRIORITÉ #1**\n```bash\nnslookup google.com\n```\nSi échec → Serveur DNS incorrect/inaccessible\n\n2. **HTTP/HTTPS (80/443)**\n```bash\ntelnet google.com 80\n```\nSi échec → Firewall bloque ports web\n\n3. **Configuration proxy** navigateur\n\n**Solution probable :** Problème DNS → Changer serveurs DNS (8.8.8.8, 1.1.1.1)",
      difficulty: "advanced",
      tags: ["troubleshooting", "DNS", "diagnostic", "networking"]
    }
  ],
  
  "hardware": [
    {
      question: "Quelles sont les différences entre DDR4 et DDR5 RAM ?",
      answer: "**DDR5 (2021+) :**\n- Fréquence : 4800-8400 MHz (vs 2133-3200 DDR4)\n- Bande passante : Jusqu'à 64 GB/s\n- Voltage : 1.1V (vs 1.2V DDR4)\n- Capacité module : Jusqu'à 128GB\n- PMIC intégré (Power Management)\n\n**DDR4 (2014+) :**\n- Plus abordable\n- Compatible systèmes existants\n- Toujours suffisant pour usage général\n\n**Incompatibles physiquement** (encoche différente)",
      difficulty: "intermediate",
      tags: ["RAM", "DDR4", "DDR5", "hardware", "memory"]
    },
    {
      question: "Quels sont les facteurs de forme principaux des cartes mères ?",
      answer: "**ATX (Advanced Technology eXtended) :**\n- Dimensions : 305 × 244 mm\n- Slots expansion : 7 max\n- Usage : PC desktop standard\n\n**Micro-ATX (mATX) :**\n- Dimensions : 244 × 244 mm\n- Slots : 4 max\n- Usage : Boîtiers compacts\n\n**Mini-ITX :**\n- Dimensions : 170 × 170 mm\n- Slot : 1 seul\n- Usage : HTPC, builds ultra-compacts\n\n**E-ATX (Extended ATX) :**\n- Dimensions : 305 × 330 mm\n- Usage : Workstations, serveurs",
      difficulty: "beginner",
      tags: ["motherboard", "form-factor", "ATX", "hardware"]
    },
    {
      question: "Quels sont les connecteurs d'alimentation ATX principaux ?",
      answer: "**Connecteur 24-pin (20+4) :**\n- Alimentation carte mère principale\n- 12V, 5V, 3.3V rails\n\n**Connecteur CPU 4+4 pin (EPS12V) :**\n- Alimentation processeur dédiée\n- Souvent 8-pin sur CPUs performants\n\n**Connecteur PCIe 6+2 pin :**\n- Alimentation carte graphique\n- 6-pin : 75W, 8-pin : 150W\n\n**Connecteur SATA :**\n- Alimentation disques/SSDs\n- 15-pin, 3.3V/5V/12V\n\n**Connecteur Molex (4-pin) :**\n- Legacy, ventilateurs, périphériques",
      difficulty: "intermediate",
      tags: ["PSU", "power", "connectors", "ATX"]
    },
    {
      question: "Quelle est la différence entre SATA et NVMe pour les SSD ?",
      answer: "**SATA SSD (Serial ATA) :**\n- Interface : SATA III (6 Gb/s)\n- Vitesse max : ~550 MB/s lecture\n- Forme : 2.5\" drive\n- Avantage : Abordable, compatible ancien matériel\n\n**NVMe SSD (Non-Volatile Memory Express) :**\n- Interface : PCIe (Gen3: 32 Gb/s, Gen4: 64 Gb/s)\n- Vitesse : 3500-7000+ MB/s lecture\n- Forme : M.2 (2280, 22110)\n- Avantage : Performance extrême, faible latence\n\n**Usage :** NVMe pour OS/apps, SATA pour stockage masse",
      difficulty: "intermediate",
      tags: ["SSD", "SATA", "NVMe", "storage"]
    },
    {
      question: "Quels sont les formats M.2 courants et leurs usages ?",
      answer: "**Formats M.2 (longueur en mm) :**\n\n**2242 :** 22mm × 42mm\n- Usage : Laptops ultra-compacts, IoT\n- Capacité limitée\n\n**2260 :** 22mm × 60mm\n- Usage : Laptops standards\n- Compromis taille/capacité\n\n**2280 :** 22mm × 80mm (PLUS COURANT)\n- Usage : Desktop, laptops gaming\n- Capacité : 256GB - 4TB\n\n**22110 :** 22mm × 110mm\n- Usage : Workstations, serveurs\n- Capacité max : Jusqu'à 8TB\n\n**Clés M.2 :** B-key (SATA), M-key (NVMe), B+M (compatible)",
      difficulty: "advanced",
      tags: ["M.2", "form-factor", "SSD", "storage"]
    },
    {
      question: "Quelle est la différence entre RAM ECC et non-ECC ?",
      answer: "**RAM ECC (Error-Correcting Code) :**\n- Détecte ET corrige erreurs 1-bit\n- Détecte erreurs 2-bit (sans correction)\n- Puce supplémentaire (9 au lieu de 8)\n- Usage : Serveurs, workstations critiques\n- Coût : +20-30% vs non-ECC\n- Performance : Légèrement inférieure\n\n**RAM Non-ECC (Standard) :**\n- Pas de correction erreurs\n- 8 puces mémoire\n- Usage : Desktop, gaming, usage général\n- Meilleur rapport performance/prix\n\n**Recommandation :** ECC si données critiques (bases de données, calcul scientifique)",
      difficulty: "advanced",
      tags: ["RAM", "ECC", "memory", "reliability"]
    },
    {
      question: "Quels sont les niveaux RAID courants, leur nombre minimum de disques et leur tolérance aux pannes ?",
      answer: "**RAID 0 (striping) :** 2 disques min.\n- Performances maximales, AUCUNE tolérance : un disque perdu = toutes les données perdues\n\n**RAID 1 (miroir) :** 2 disques min.\n- Supporte la perte d'1 disque, capacité utile = 50 %\n\n**RAID 5 (striping + parité) :** 3 disques min.\n- Supporte la perte d'1 disque, capacité utile = (n-1) disques\n\n**RAID 6 (double parité) :** 4 disques min.\n- Supporte la perte de 2 disques\n\n**RAID 10 (miroirs agrégés) :** 4 disques min.\n- Supporte la perte d'1 disque par miroir, performances + redondance\n\n**Rappel :** le RAID n'est PAS une sauvegarde (une suppression ou un ransomware sont répliqués sur tous les disques)",
      difficulty: "intermediate",
      tags: ["RAID", "storage", "redondance", "hardware"]
    },
    {
      question: "Quels sont les débits des versions USB et les types de connecteurs ?",
      answer: "**Versions et débits :**\n- USB 2.0 : 480 Mb/s\n- USB 3.2 Gen 1 (ex-USB 3.0) : 5 Gb/s\n- USB 3.2 Gen 2 : 10 Gb/s\n- USB 3.2 Gen 2x2 : 20 Gb/s (USB-C uniquement)\n- USB4 : jusqu'à 40 Gb/s (USB-C uniquement)\n\n**Connecteurs :**\n- Type-A : rectangulaire, côté hôte\n- Type-B / Micro-B : imprimantes, anciens périphériques\n- Type-C : réversible, alimentation (USB PD) et vidéo (mode alternatif)\n\n**Thunderbolt 3/4 :** 40 Gb/s via connecteur USB-C\n\n**Piège d'examen :** un connecteur USB-C ne garantit pas le débit, c'est la version USB qui le fixe",
      difficulty: "intermediate",
      tags: ["USB", "Thunderbolt", "cables", "hardware"]
    },
    {
      question: "Quelles sont les différences entre les connecteurs vidéo VGA, DVI, HDMI et DisplayPort ?",
      answer: "**VGA (DE-15) :** analogique uniquement, ancien\n\n**DVI :**\n- DVI-D : numérique\n- DVI-A : analogique\n- DVI-I : numérique + analogique\n- Pas d'audio (en standard)\n\n**HDMI :** numérique, audio + vidéo, standard TV et grand public\n\n**DisplayPort :** numérique, audio + vidéo, chaînage de plusieurs écrans (MST), standard PC et pro\n\n**USB-C (mode alternatif DisplayPort) :** vidéo + données + alimentation par un seul câble\n\n**Dépannage :** un adaptateur passif DisplayPort vers HDMI ne fonctionne que si la source supporte le DP++ (Dual-Mode)",
      difficulty: "beginner",
      tags: ["video", "HDMI", "DisplayPort", "connectors"]
    },
    {
      question: "Quelles sont les 7 étapes du processus d'impression laser ?",
      answer: "**Ordre CompTIA :**\n\n1. **Processing** : le document est converti en image (raster) en mémoire\n2. **Charging** : le tambour reçoit une charge négative uniforme\n3. **Exposing** : le laser décharge le tambour là où l'image doit apparaître\n4. **Developing** : le toner se fixe sur les zones déchargées\n5. **Transferring** : le toner passe du tambour au papier (rouleau de transfert)\n6. **Fusing** : la chaleur et la pression fondent le toner sur le papier\n7. **Cleaning** : le tambour est débarrassé du toner restant et de sa charge\n\n**Dépannage :** toner qui s'efface au toucher → unité de fusion (fuser) défaillante",
      difficulty: "intermediate",
      tags: ["printer", "laser", "imaging", "hardware"]
    },
    {
      question: "Comment choisir et dimensionner une alimentation (PSU) ?",
      answer: "**Puissance :**\n- Additionner la consommation des composants (CPU et GPU surtout)\n- Règle courante : garder une marge de 20 à 30 %\n\n**Certification 80 PLUS (rendement croissant) :**\n- Standard < Bronze < Silver < Gold < Platinum < Titanium\n- Meilleur rendement = moins de chaleur et de consommation\n\n**Modulaire / semi-modulaire / non modulaire :**\n- Modulaire : seuls les câbles utiles sont branchés (meilleur flux d'air)\n\n**Tension d'entrée :** 115 V / 230 V, sélection automatique sur les blocs modernes (sélecteur manuel sur les anciens)\n\n**Serveurs :** alimentations redondantes remplaçables à chaud (hot-swap)\n\n**Sécurité :** ne jamais ouvrir un bloc d'alimentation (condensateurs chargés)",
      difficulty: "intermediate",
      tags: ["PSU", "power", "80 PLUS", "hardware"]
    },
    {
      question: "Que faut-il savoir sur les processeurs : architecture, cœurs, virtualisation, socket ?",
      answer: "**Architectures :**\n- x86-64 (Intel, AMD) : PC et serveurs\n- ARM : smartphones, tablettes, Mac Apple Silicon, faible consommation\n\n**Cœurs et threads :**\n- Cœur = unité de calcul physique\n- Hyper-Threading (Intel) / SMT (AMD) : 2 threads par cœur\n\n**Virtualisation matérielle :**\n- Intel VT-x / AMD-V, à activer dans l'UEFI\n- Indispensable pour Hyper-V, VMware et les VM 64 bits sous VirtualBox\n\n**Socket :** le CPU doit correspondre au socket de la carte mère (ex. LGA 1700 chez Intel, AM5 chez AMD)\n\n**Dépannage :** VM 64 bits impossible à lancer → vérifier que VT-x / AMD-V est activé",
      difficulty: "intermediate",
      tags: ["CPU", "ARM", "virtualisation", "socket"]
    },
    {
      question: "Quelles sont les catégories de câbles réseau et leurs débits ?",
      answer: "**Cuivre (RJ45, 100 m max) :**\n- Cat 5e : 1 Gb/s\n- Cat 6 : 1 Gb/s sur 100 m, 10 Gb/s jusqu'à environ 55 m\n- Cat 6a : 10 Gb/s sur 100 m\n\n**Câblage :** normes T568A et T568B\n- Mêmes normes aux deux extrémités = câble droit\n- T568A d'un côté, T568B de l'autre = câble croisé\n\n**Blindage :** UTP (non blindé) / STP (blindé, environnements perturbés)\n**Gaine plenum :** dans les faux plafonds (fumées moins toxiques)\n\n**Fibre optique :**\n- Monomode (SMF) : longues distances, laser\n- Multimode (MMF) : courtes distances, moins chère\n- Connecteurs : LC, SC, ST",
      difficulty: "intermediate",
      tags: ["cables", "Cat6", "fibre", "hardware"]
    },
    {
      question: "Quelles sont les caractéristiques des disques durs (HDD) et comment repérer une panne ?",
      answer: "**Disques durs (HDD) :**\n- Vitesses de rotation : 5 400 / 7 200 tr/min (grand public), 10 000 / 15 000 tr/min (serveurs)\n- Formats : 3,5 pouces (bureau), 2,5 pouces (portable)\n- Plus la vitesse est élevée, meilleurs sont les temps d'accès\n\n**SSD :** aucune pièce mobile, temps d'accès bien plus courts, résistant aux chocs\n\n**Hybride (SSHD) :** HDD + cache flash\n\n**Signes de panne HDD :** cliquetis, lenteurs, secteurs défectueux → vérifier les données SMART puis sauvegarder immédiatement",
      difficulty: "beginner",
      tags: ["HDD", "storage", "SMART", "hardware"]
    },
    {
      question: "Quels réglages UEFI faut-il connaître (Secure Boot, TPM, ordre de démarrage) ?",
      answer: "**Fonctions clés :**\n- **Ordre de démarrage** : USB, réseau (PXE), disque\n- **Secure Boot** : n'accepte que des chargeurs de démarrage signés\n- **TPM 2.0** : puce de sécurité (clés BitLocker, intégrité du démarrage)\n- **Mots de passe** : accès à la configuration et au démarrage\n- **Virtualisation** : activation de VT-x / AMD-V\n\n**Windows 11 exige :** UEFI compatible Secure Boot + TPM 2.0\n\n**UEFI vs BIOS :** UEFI = interface graphique, démarrage sur GPT, Secure Boot ; BIOS = ancien système, démarrage sur MBR\n\n**Pile CMOS :** conserve la date, l'heure et les réglages ; une horloge qui se dérègle → pile à remplacer",
      difficulty: "intermediate",
      tags: ["UEFI", "BIOS", "TPM", "Secure Boot"]
    }
  ],

  "os": [
    {
      question: "Quelles sont les éditions Windows 10/11 principales et leurs différences ?",
      answer: "**Windows Home :**\n- Usage : Grand public, famille\n- BitLocker : Non\n- Domain join : Non\n- RDP server : Non\n- Hyper-V : Non\n\n**Windows Pro :**\n- Usage : Professionnels, PME\n- BitLocker : Oui\n- Domain join : Oui (Active Directory)\n- RDP server : Oui\n- Hyper-V : Oui\n- Group Policy : Oui\n\n**Windows Enterprise :**\n- Usage : Grandes entreprises\n- Licensing : Volume\n- Features : DirectAccess, AppLocker, BranchCache\n\n**Windows Education :**\n- Identique à Enterprise\n- Licensing : Écoles/universités",
      difficulty: "intermediate",
      tags: ["Windows", "editions", "licensing", "OS"]
    },
    {
      question: "Quels sont les chemins système Windows critiques ?",
      answer: "**%SystemRoot% (C:\\Windows) :**\n- OS Windows principal\n\n**%SystemRoot%\\System32 :**\n- DLLs, drivers, utilitaires système\n- Requis pour démarrage\n\n**%ProgramFiles% (C:\\Program Files) :**\n- Applications 64-bit\n\n**%ProgramFiles(x86)% :**\n- Applications 32-bit sur système 64-bit\n\n**%AppData% :**\n- Données utilisateur applications\n- Local : Non synchronisé\n- Roaming : Synchronisé domaine\n\n**%Temp% :**\n- Fichiers temporaires\n- Nettoyage régulier recommandé",
      difficulty: "beginner",
      tags: ["Windows", "paths", "system", "directories"]
    },
    {
      question: "Quelle est la différence entre MBR et GPT ?",
      answer: "**MBR (Master Boot Record) - Legacy :**\n- Max : 4 partitions primaires\n- Taille max partition : 2 TB\n- Boot : BIOS uniquement\n- CRC : Non (vulnérable corruption)\n\n**GPT (GUID Partition Table) - Moderne :**\n- Max : 128 partitions\n- Taille max partition : 9.4 ZB (zettabytes)\n- Boot : UEFI (requis Windows 10/11)\n- CRC : Oui (redondance, récupération)\n- Table partition : Backup automatique\n\n**Conversion :** MBR → GPT possible (mbr2gpt.exe Windows)\n\n**Recommandation :** GPT pour tous nouveaux systèmes",
      difficulty: "intermediate",
      tags: ["MBR", "GPT", "partitioning", "UEFI"]
    },
    {
      question: "Quels sont les niveaux d'exécution (runlevels) Linux équivalents systemd ?",
      answer: "**SysVinit Runlevels → Systemd Targets :**\n\n**Runlevel 0 → poweroff.target**\n- Arrêt système\n\n**Runlevel 1 → rescue.target**\n- Mode mono-utilisateur (maintenance)\n\n**Runlevel 3 → multi-user.target**\n- Multi-utilisateur, pas de GUI\n- Serveurs headless\n\n**Runlevel 5 → graphical.target**\n- Multi-utilisateur + GUI\n- Desktop Linux standard\n\n**Runlevel 6 → reboot.target**\n- Redémarrage\n\n**Commandes :**\n```bash\nsystemctl get-default  # Target par défaut\nsystemctl set-default multi-user.target\n```",
      difficulty: "intermediate",
      tags: ["Linux", "systemd", "runlevels", "targets"]
    },
    {
      question: "Quelles sont les permissions Linux et leur notation octale ?",
      answer: "**Notation symbolique : rwxrwxrwx**\n- r (read) = 4\n- w (write) = 2\n- x (execute) = 1\n- - (aucun) = 0\n\n**Structure : Owner | Group | Others**\n\n**Exemples courants :**\n- **755** (rwxr-xr-x) : Exécutables, scripts\n- **644** (rw-r--r--) : Fichiers texte standard\n- **600** (rw-------) : Fichiers sensibles (clés SSH)\n- **777** (rwxrwxrwx) : Tous droits (DÉCONSEILLÉ)\n- **700** (rwx------) : Dossiers privés utilisateur\n\n**Commandes :**\n```bash\nchmod 755 script.sh\nchmod u+x fichier\n```",
      difficulty: "beginner",
      tags: ["Linux", "permissions", "chmod", "security"]
    },
    {
      question: "Quelle est la différence entre apt, apt-get et dpkg ?",
      answer: "**dpkg (Debian Package) - Bas niveau :**\n- Installation manuelle paquets .deb\n- Ne gère PAS les dépendances\n- Commande : `dpkg -i package.deb`\n\n**apt-get - Ancien outil :**\n- Gestion dépendances automatique\n- Installation depuis dépôts\n- Scripts/automation\n- Commande : `apt-get install package`\n\n**apt - Moderne (recommandé) :**\n- Interface simplifiée d'apt-get\n- Barre progression, couleurs\n- Usage interactif\n- Commande : `apt install package`\n\n**Recommandation :**\n- **Interactif** : `apt`\n- **Scripts** : `apt-get` (sortie stable)\n- **Fichiers .deb** : `dpkg` puis `apt install -f`",
      difficulty: "intermediate",
      tags: ["Linux", "apt", "package-management", "Debian"]
    },
    {
      question: "Comment fonctionne le système de fichiers ext4 ?",
      answer: "**ext4 (Fourth Extended Filesystem) :**\n\n**Caractéristiques :**\n- Taille max fichier : 16 TB\n- Taille max partition : 1 EB (exabyte)\n- Journaling : Oui (récupération crash)\n- Extents : Allocation contiguë (performance)\n- Delayed allocation : Optimisation écriture\n\n**Avantages vs ext3 :**\n- Performance supérieure (large files)\n- Support volumes plus grands\n- Fragmentation réduite\n- Timestamps précis (nanoseconde)\n\n**Limitations :**\n- Pas de snapshots natifs (contrairement à Btrfs)\n- Compression : Non native\n\n**Usage :** Standard Linux desktop/serveur",
      difficulty: "advanced",
      tags: ["Linux", "ext4", "filesystem", "storage"]
    },
    {
      question: "Qu'est-ce que le fichier /etc/fstab et sa syntaxe ?",
      answer: "**fstab (File System Table) :**\nConfiguration montage automatique partitions au boot.\n\n**Syntaxe (6 colonnes) :**\n```\nDevice  Mountpoint  FStype  Options  Dump  Pass\n```\n\n**Exemple :**\n```\nUUID=xxx-yyy  /  ext4  defaults  0  1\n/dev/sdb1  /data  ext4  rw,noatime  0  2\n```\n\n**Colonnes :**\n1. **Device** : UUID, /dev/sdX, LABEL\n2. **Mountpoint** : Point montage (/mnt/data)\n3. **FStype** : ext4, ntfs, vfat, etc.\n4. **Options** : defaults, ro, noexec, nosuid\n5. **Dump** : Backup (0=non, 1=oui)\n6. **Pass** : Ordre fsck (0=skip, 1=root, 2=autres)\n\n**Test sans redémarrage :**\n```bash\nmount -a  # Monte tout fstab\n```",
      difficulty: "advanced",
      tags: ["Linux", "fstab", "mounting", "filesystem"]
    }
  ],

  "security": [
    {
      question: "Quels sont les types de malware principaux et leurs caractéristiques ?",
      answer: "**Virus :**\n- Infecte fichiers exécutables\n- Requiert action utilisateur\n- Se propage via partage fichiers\n\n**Worm (Ver) :**\n- Auto-réplication sans interaction\n- Exploite vulnérabilités réseau\n- Propagation rapide\n\n**Trojan (Cheval de Troie) :**\n- Déguisé en logiciel légitime\n- Ouvre backdoor, vole données\n- N'auto-réplique PAS\n\n**Ransomware :**\n- Chiffre fichiers utilisateur\n- Demande rançon (Bitcoin)\n- Exemples : WannaCry, Cryptolocker\n\n**Spyware :**\n- Collecte données (keylogger, screenshots)\n- Souvent lié adware\n\n**Rootkit :**\n- Masque présence malware\n- Accès niveau kernel\n- Très difficile à détecter",
      difficulty: "intermediate",
      tags: ["malware", "security", "threats", "virus"]
    },
    {
      question: "Qu'est-ce que le principe du moindre privilège (Least Privilege) ?",
      answer: "**Définition :**\nDonner uniquement les permissions MINIMALES nécessaires pour accomplir une tâche.\n\n**Application pratique :**\n\n**Comptes utilisateurs :**\n- Pas d'admin par défaut\n- Compte standard pour usage quotidien\n- Élévation temporaire (sudo, UAC)\n\n**Services/Applications :**\n- Compte dédié non-privilégié\n- Pas d'exécution en root/SYSTEM\n\n**Permissions fichiers :**\n- Lecture seule si modification non requise\n- Accès dossier limité au nécessaire\n\n**Avantages sécurité :**\n- Limite propagation malware\n- Réduit impact compromission\n- Prévient modifications accidentelles\n\n**Exemple :** Serveur web Apache s'exécute sous compte 'www-data' (non root)",
      difficulty: "intermediate",
      tags: ["security", "least-privilege", "access-control", "best-practices"]
    },
    {
      question: "Quelle est la différence entre chiffrement symétrique et asymétrique ?",
      answer: "**Chiffrement Symétrique :**\n- **Même clé** pour chiffrement ET déchiffrement\n- Rapide, peu coûteux en ressources\n- Problème : Distribution sécurisée de la clé\n- Algorithmes : AES-256, 3DES, ChaCha20\n- Usage : Chiffrement fichiers, VPN, disques\n\n**Chiffrement Asymétrique (Clé publique) :**\n- **Paire de clés** : publique (chiffrer) + privée (déchiffrer)\n- Lent, coûteux en ressources\n- Avantage : Pas de partage clé secrète\n- Algorithmes : RSA, ECC, Diffie-Hellman\n- Usage : HTTPS, SSH, signatures numériques\n\n**Hybride (meilleure pratique) :**\nAsymétrique échange clé symétrique, puis symétrique pour données (SSL/TLS)",
      difficulty: "advanced",
      tags: ["encryption", "cryptography", "symmetric", "asymmetric"]
    },
    {
      question: "Qu'est-ce qu'une attaque par force brute et comment la prévenir ?",
      answer: "**Attaque Force Brute :**\nTentative systématique de toutes combinaisons possibles pour deviner mot de passe/clé.\n\n**Variantes :**\n- **Brute force simple** : Toutes combinaisons\n- **Dictionary attack** : Liste mots communs\n- **Rainbow tables** : Hashes précalculés\n\n**Préventions :**\n\n**1. Politique mots de passe forts :**\n- Longueur min : 12+ caractères\n- Complexité : Majuscules, chiffres, symboles\n- Pas de mots dictionnaire\n\n**2. Rate limiting :**\n- Délai entre tentatives\n- Verrouillage après X échecs\n\n**3. Multi-Factor Authentication (MFA) :**\n- Code SMS, app authenticator\n- Token physique (YubiKey)\n\n**4. Hashing sécurisé :**\n- Bcrypt, Argon2, PBKDF2\n- Salt unique par utilisateur\n\n**5. CAPTCHA** sur formulaires login",
      difficulty: "intermediate",
      tags: ["security", "brute-force", "passwords", "prevention"]
    },
    {
      question: "Qu'est-ce que le Social Engineering et quelles sont les techniques courantes ?",
      answer: "**Social Engineering :**\nManipulation psychologique pour obtenir informations confidentielles ou accès non autorisé.\n\n**Techniques courantes :**\n\n**Phishing :**\n- Email frauduleux imitant organisation légitime\n- Lien vers faux site (credential harvesting)\n- Variantes : Spear phishing (ciblé), Whaling (dirigeants)\n\n**Pretexting :**\n- Scénario inventé (support IT, RH, etc.)\n- Appel téléphonique pour obtenir infos\n\n**Baiting :**\n- Clé USB infectée laissée parking/réception\n- Téléchargement gratuit piégé\n\n**Tailgating/Piggybacking :**\n- Suivre employé dans zone sécurisée\n\n**Quid Pro Quo :**\n- Offrir service contre informations\n\n**Prévention :**\n- Formation sensibilisation employés\n- Vérification identité (callback)\n- Politique accès physique stricte\n- Méfiance emails/appels non sollicités",
      difficulty: "beginner",
      tags: ["social-engineering", "phishing", "security", "awareness"]
    },
    {
      question: "Qu'est-ce qu'un firewall et quels sont les types principaux ?",
      answer: "**Firewall (Pare-feu) :**\nDispositif filtrant trafic réseau selon règles de sécurité.\n\n**Types de firewalls :**\n\n**1. Packet Filtering (Stateless) :**\n- Analyse en-têtes paquets (IP, port, protocole)\n- Rapide mais basique\n- Ne suit PAS état connexion\n\n**2. Stateful Inspection :**\n- Suit état connexions (NEW, ESTABLISHED, RELATED)\n- Plus sécurisé que stateless\n- Standard moderne\n\n**3. Application Layer (Layer 7) :**\n- Inspecte contenu applicatif (HTTP, FTP)\n- Détecte malware, SQL injection\n- WAF (Web Application Firewall)\n\n**4. Next-Gen Firewall (NGFW) :**\n- DPI (Deep Packet Inspection)\n- IPS/IDS intégré\n- Filtrage URL, anti-malware\n\n**Déploiement :**\n- **Network firewall** : Périmètre réseau\n- **Host firewall** : Windows Defender, iptables",
      difficulty: "intermediate",
      tags: ["firewall", "security", "network", "filtering"]
    }
  ],

  "troubleshooting": [
    {
      question: "Quelle est la méthodologie CompTIA de troubleshooting en 6 étapes ?",
      answer: "**1. Identifier le problème :**\n- Questionner utilisateur\n- Déterminer symptômes\n- Identifier changements récents\n- Dupliquer problème si possible\n\n**2. Établir théorie cause probable :**\n- Cause simple → complexe\n- Considérer évidences\n- Questionner l'évident\n\n**3. Tester théorie :**\n- Si confirmée → planifier solution\n- Si infirmée → nouvelle théorie\n- Escalader si nécessaire\n\n**4. Établir plan d'action :**\n- Référencer documentation\n- Considérer impact utilisateur\n- Approuver avec management si critique\n\n**5. Implémenter solution :**\n- Appliquer correctif\n- Tester fonctionnalité\n\n**6. Vérifier et documenter :**\n- Confirmer résolution\n- Prévenir récurrence\n- Documenter actions (ticket, KB)",
      difficulty: "beginner",
      tags: ["troubleshooting", "methodology", "CompTIA", "process"]
    },
    {
      question: "Quels sont les outils Windows de diagnostic réseau essentiels ?",
      answer: "**ping :**\n- Test connectivité ICMP\n- `ping 8.8.8.8` ou `ping google.com`\n- Options : -t (continu), -n (count)\n\n**ipconfig :**\n- Affiche config IP\n- `ipconfig /all` : Détails complets\n- `ipconfig /release` puis `/renew` : Renouveler DHCP\n- `ipconfig /flushdns` : Vider cache DNS\n\n**nslookup :**\n- Test résolution DNS\n- `nslookup google.com`\n- `nslookup google.com 8.8.8.8` : Serveur spécifique\n\n**tracert (traceroute) :**\n- Chemin paquets vers destination\n- Identifie hop lent/bloqué\n\n**netstat :**\n- Connexions actives, ports listening\n- `netstat -ano` : Avec PID processus\n\n**pathping :**\n- Combinaison ping + tracert\n- Statistiques latence par hop",
      difficulty: "beginner",
      tags: ["troubleshooting", "Windows", "networking", "tools"]
    },
    {
      question: "Comment diagnostiquer un écran bleu Windows (BSOD) ?",
      answer: "**BSOD (Blue Screen of Death) - Analyse :**\n\n**1. Noter code erreur STOP :**\n- Ex : `DRIVER_IRQL_NOT_LESS_OR_EQUAL`\n- Ex : `PAGE_FAULT_IN_NONPAGED_AREA`\n- Fichier mentionné (souvent driver)\n\n**2. Localiser fichiers minidump :**\n- Chemin : `C:\\Windows\\Minidump\\`\n- Analyser avec WinDbg ou BlueScreenView\n\n**3. Causes courantes :**\n- **Drivers** : Mise à jour récente, incompatible\n- **RAM défectueuse** : Tester avec MemTest86+\n- **Overheating** : CPU/GPU température critique\n- **Hardware défaillant** : Disque, PSU\n- **Corruption système** : Malware, fichiers OS\n\n**4. Actions correctives :**\n```cmd\nsfc /scannow  # Vérifier intégrité système\nDISM /Online /Cleanup-Image /RestoreHealth\nchkdsk /f /r  # Vérifier disque\n```\n\n**5. Mode sans échec :**\n- Boot Safe Mode\n- Désinstaller driver problématique\n- Restauration système si récent",
      difficulty: "intermediate",
      tags: ["troubleshooting", "BSOD", "Windows", "crash"]
    },
    {
      question: "Comment diagnostiquer un ordinateur qui ne démarre pas (no POST) ?",
      answer: "**Symptôme :** Pas de POST (Power-On Self-Test), écran noir, pas de beep.\n\n**Diagnostic systématique :**\n\n**1. Vérifier alimentation :**\n- PSU allumé (switch)\n- Cable secteur branché\n- Test PSU : Jumper paperclip (pin 4+5)\n- Tester autre prise murale\n\n**2. Écouter beep codes :**\n- 1 beep long : RAM\n- Beeps continus : RAM non détectée\n- Pas de beep : CPU, carte mère, speaker\n\n**3. Composants minimum (breadboard) :**\n- Carte mère + CPU + 1 barrette RAM\n- PSU connecté (24-pin + CPU 8-pin)\n- Pas de GPU si iGPU disponible\n- Court-circuiter pins power switch\n\n**4. Vérifications hardware :**\n- RAM réinsérée (slot alternatif)\n- CPU correctement assis (pins AMD)\n- Ventilateur CPU connecté\n- Câbles PSU tous branchés\n\n**5. Reset CMOS :**\n- Retirer pile 5 min OU jumper CLRTC\n- Réinitialise BIOS/UEFI\n\n**6. Composant défaillant :**\n- Tester RAM/GPU/PSU sur autre PC\n- Si rien → Carte mère ou CPU",
      difficulty: "advanced",
      tags: ["troubleshooting", "POST", "hardware", "boot"]
    },
    {
      question: "Comment identifier et résoudre un problème de surchauffe PC ?",
      answer: "**Symptômes surchauffe :**\n- Shutdowns aléatoires\n- BSOD sous charge\n- Throttling performance\n- Bruit ventilateurs excessif\n\n**Diagnostic températures :**\n\n**Logiciels monitoring :**\n- HWMonitor, Core Temp, MSI Afterburner\n- **CPU** : Max 80-90°C sous charge\n- **GPU** : Max 85-90°C sous charge\n- **Idle** : 30-50°C selon composant\n\n**Causes courantes :**\n\n**1. Pâte thermique sèche :**\n- Réappliquer (grain riz)\n- Nettoyage IPA 99% avant\n\n**2. Ventilateurs obstrués/défaillants :**\n- Dépoussiérage air comprimé\n- Vérifier rotation (RPM)\n- Remplacer si bearing défaillant\n\n**3. Flux d'air boîtier :**\n- Config : Avant intake, arrière/haut exhaust\n- Câbles gênant flux\n\n**4. Heatsink mal monté :**\n- Reseat ventirad CPU\n- Vérifier 4 clips/vis montage\n\n**5. Overclocking agressif :**\n- Réduire fréquences/voltage\n- Retour paramètres stock",
      difficulty: "intermediate",
      tags: ["troubleshooting", "overheating", "cooling", "thermal"]
    }
  ],

  "mobile": [
    {
      question: "Quelles sont les différences entre iOS et Android ?",
      answer: "**iOS (Apple) :**\n- **Closed source**, écosystème fermé\n- App Store : Curation stricte\n- Mises à jour : 5-6 ans support\n- Hardware : iPhones Apple uniquement\n- Personnalisation : Limitée\n- Sécurité : Sandboxing strict\n- Prix : Premium (€800-€1500)\n\n**Android (Google) :**\n- **Open source** (AOSP)\n- Play Store : Moins restrictif\n- Mises à jour : 2-3 ans (varie fabricant)\n- Hardware : Multi-fabricants (Samsung, Pixel, Xiaomi)\n- Personnalisation : Étendue (launchers, widgets)\n- Sécurité : Google Play Protect\n- Prix : Gamme large (€150-€1500)\n\n**Cas d'usage :**\n- iOS : Intégration Apple, simplicité, longévité\n- Android : Flexibilité, choix hardware, prix variés",
      difficulty: "beginner",
      tags: ["mobile", "iOS", "Android", "comparison"]
    },
    {
      question: "Qu'est-ce que le MDM (Mobile Device Management) ?",
      answer: "**MDM (Mobile Device Management) :**\nSolution centralisée de gestion/sécurisation appareils mobiles entreprise.\n\n**Fonctionnalités principales :**\n\n**Configuration :**\n- Déploiement apps métier\n- Config WiFi, VPN, email automatique\n- Profiles sécurité (PIN, chiffrement)\n\n**Sécurité :**\n- Force PIN/biométrie\n- Wipe distant si vol/perte\n- Containerisation données pro/perso (BYOD)\n- Blocage apps non autorisées\n\n**Compliance :**\n- Détection jailbreak/root\n- Audits sécurité\n- Géolocalisation (si autorisé)\n\n**Gestion :**\n- Inventaire appareils\n- Mises à jour OS forcées\n- Support technique distant\n\n**Solutions populaires :**\n- Microsoft Intune\n- VMware Workspace ONE\n- Jamf (Apple)\n- Google Workspace (Android)\n\n**Usage :** BYOD, corporate devices, éducation",
      difficulty: "intermediate",
      tags: ["MDM", "mobile", "security", "enterprise"]
    },
    {
      question: "Comment configurer email professionnel sur smartphone (Exchange ActiveSync) ?",
      answer: "**Exchange ActiveSync (EAS) :**\nProtocole synchronisation email/calendrier/contacts Microsoft.\n\n**Configuration manuelle :**\n\n**iOS (Mail app) :**\n1. Réglages → Mail → Comptes → Ajouter compte\n2. Sélectionner Exchange\n3. Entrer email professionnel\n4. Serveur : `outlook.office365.com` (Microsoft 365)\n   OU serveur Exchange on-premise\n5. Domaine : Souvent vide (M365) ou `ENTREPRISE\\`\n6. Utilisateur : email complet\n7. Mot de passe\n8. Activer : Mail, Calendrier, Contacts\n\n**Android (Gmail app) :**\n1. Gmail → Paramètres → Ajouter compte\n2. Sélectionner Exchange et Office 365\n3. Email + mot de passe\n4. Accepter politique MDM si requis\n5. Configuration automatique via Autodiscover\n\n**Troubleshooting :**\n- Vérifier politique ActiveSync activée (admin)\n- Firewall : Port 443 ouvert\n- Certificat SSL valide serveur\n- MFA : Mot de passe application si activé",
      difficulty: "intermediate",
      tags: ["mobile", "email", "Exchange", "ActiveSync"]
    }
  ],

  "virtualization": [
    {
      question: "Quelle est la différence entre un hyperviseur de type 1 et de type 2 ?",
      answer: "**Type 1 (bare-metal) :**\n- S'installe directement sur le matériel, sans OS hôte\n- Performances et isolation maximales\n- Exemples : VMware ESXi, Microsoft Hyper-V, Proxmox VE (KVM)\n- Usage : serveurs, datacenters\n\n**Type 2 (hébergé) :**\n- S'exécute comme une application sur un OS hôte\n- Plus simple à installer, un peu moins performant\n- Exemples : VMware Workstation, Oracle VirtualBox\n- Usage : postes de travail, labs, tests\n\n**Piège d'examen :** Hyper-V reste un hyperviseur de type 1, même activé sur Windows 10/11 Pro",
      difficulty: "beginner",
      tags: ["hyperviseur", "type 1", "type 2", "virtualisation"]
    },
    {
      question: "Quels sont les prérequis pour faire tourner des machines virtuelles sur un poste ?",
      answer: "**Processeur :**\n- Virtualisation matérielle Intel VT-x / AMD-V activée dans l'UEFI\n- SLAT (Intel EPT / AMD RVI) exigé par Hyper-V sur Windows client\n\n**Mémoire :** RAM de l'hôte + RAM de chaque VM lancée en même temps\n\n**Stockage :** espace pour les disques virtuels et les snapshots, SSD recommandé\n\n**Réseau :** carte réseau partagée ou dédiée selon le mode réseau des VM\n\n**Sécurité :** une VM doit être mise à jour et protégée comme une machine physique",
      difficulty: "intermediate",
      tags: ["VT-x", "AMD-V", "prérequis", "virtualisation"]
    },
    {
      question: "Quels sont les modes réseau d'une machine virtuelle ?",
      answer: "**NAT :**\n- La VM partage l'adresse IP de l'hôte pour sortir sur le réseau\n- Accès Internet, mais VM non joignable depuis le LAN par défaut\n\n**Pont (Bridged) :**\n- La VM apparaît sur le LAN comme une machine physique, avec sa propre IP\n\n**Réseau privé hôte (Host-only) :**\n- Communication entre l'hôte et les VM uniquement, pas d'accès extérieur\n\n**Réseau interne :**\n- Communication entre VM uniquement (VirtualBox)\n\n**Exemple VMware Workstation :** VMnet0 = pont, VMnet1 = host-only, VMnet8 = NAT",
      difficulty: "intermediate",
      tags: ["NAT", "bridged", "host-only", "réseau virtuel"]
    },
    {
      question: "Quelle est la différence entre IaaS, PaaS et SaaS ?",
      answer: "**IaaS (Infrastructure as a Service) :**\n- Le fournisseur gère le matériel, le réseau, la virtualisation\n- Le client gère l'OS, les applications, les données\n- Exemples : AWS EC2, Azure Virtual Machines\n\n**PaaS (Platform as a Service) :**\n- Le fournisseur gère aussi l'OS et l'environnement d'exécution\n- Le client gère ses applications et ses données\n- Exemples : Azure App Service, Google App Engine\n\n**SaaS (Software as a Service) :**\n- Application complète prête à l'emploi\n- Le client gère seulement ses données et ses utilisateurs\n- Exemples : Microsoft 365, Gmail\n\n**Repère :** de IaaS à SaaS, le client gère de moins en moins de choses",
      difficulty: "beginner",
      tags: ["cloud", "IaaS", "PaaS", "SaaS"]
    },
    {
      question: "Quels sont les modèles de déploiement du cloud ?",
      answer: "**Cloud public :** infrastructure partagée entre plusieurs clients, chez un fournisseur (AWS, Azure, GCP)\n\n**Cloud privé :** infrastructure dédiée à une seule organisation, sur site ou hébergée\n\n**Cloud hybride :** combinaison public + privé, avec des échanges entre les deux\n\n**Cloud communautaire :** partagé entre organisations aux besoins communs (administrations, santé)\n\n**Critères de choix :** coût, contrôle, conformité (RGPD), sensibilité des données",
      difficulty: "beginner",
      tags: ["cloud", "public", "privé", "hybride"]
    },
    {
      question: "Quelles sont les caractéristiques clés du cloud computing ?",
      answer: "**Élasticité :** les ressources augmentent ou diminuent automatiquement selon la charge\n\n**Mutualisation (multitenancy) :** plusieurs clients partagent la même infrastructure, isolés les uns des autres\n\n**Facturation à l'usage (metered) :** on paie ce que l'on consomme\n\n**Disponibilité :** redondance entre centres de données, engagements de service (SLA)\n\n**Libre-service :** le client provisionne ses ressources lui-même via un portail ou une API\n\n**Synchronisation de fichiers :** données à jour sur tous les appareils (OneDrive, Google Drive)",
      difficulty: "intermediate",
      tags: ["cloud", "élasticité", "multitenancy", "SLA"]
    },
    {
      question: "Quelle est la différence entre une machine virtuelle, un conteneur et un bureau virtuel (VDI) ?",
      answer: "**Machine virtuelle :**\n- Embarque un OS complet\n- Isolation forte, démarrage plus lent, plus gourmande\n\n**Conteneur (Docker) :**\n- Partage le noyau de l'OS hôte\n- Léger, démarre en quelques secondes, isolation plus faible\n- Idéal pour déployer une application identique partout\n\n**VDI (Virtual Desktop Infrastructure) :**\n- Bureaux virtuels hébergés sur des serveurs, affichés à distance\n- Gestion centralisée, poste client léger\n\n**Virtualisation d'application :** l'application tourne isolée de l'OS local, sans installation classique",
      difficulty: "intermediate",
      tags: ["conteneur", "Docker", "VDI", "virtualisation"]
    },
    {
      question: "Pourquoi utiliser la virtualisation sur un poste client ?",
      answer: "**Sandbox :** tester un fichier ou un logiciel suspect sans risque pour l'hôte\n\n**Test et développement :** reproduire un environnement, revenir en arrière grâce aux snapshots\n\n**Logiciels anciens (legacy) :** faire tourner une application qui exige un ancien OS\n\n**Multi-plateforme :** utiliser Linux et Windows sur la même machine\n\n**Formation et labs :** monter un réseau complet (pare-feu, serveurs, clients) sur un seul PC",
      difficulty: "beginner",
      tags: ["sandbox", "snapshot", "lab", "virtualisation"]
    }
  ],

  "procedures": [
    {
      question: "Quelles sont les étapes d'une gestion des changements (change management) ?",
      answer: "**Avant le changement :**\n- Demande documentée : objectif, périmètre, date\n- Analyse des risques et de l'impact (utilisateurs, services)\n- Plan de retour arrière (rollback)\n- Test en environnement isolé (sandbox)\n- Validation par le comité des changements (CAB) et le responsable\n\n**Pendant :** application dans la fenêtre de maintenance prévue, utilisateurs prévenus\n\n**Après :** vérification, documentation des résultats, information des utilisateurs\n\n**Principe :** aucun changement en production sans approbation ni plan de retour arrière",
      difficulty: "intermediate",
      tags: ["change management", "CAB", "rollback", "procédures"]
    },
    {
      question: "Quelle est la différence entre sauvegarde complète, incrémentielle et différentielle ?",
      answer: "**Complète :** copie toutes les données\n- Restauration la plus simple, mais lente et volumineuse\n\n**Incrémentielle :** copie ce qui a changé depuis la DERNIÈRE sauvegarde, quelle qu'elle soit\n- Rapide et légère\n- Restauration : complète + TOUTES les incrémentielles, dans l'ordre\n\n**Différentielle :** copie ce qui a changé depuis la dernière sauvegarde COMPLÈTE\n- Grossit à chaque fois\n- Restauration : complète + la DERNIÈRE différentielle\n\n**Règle 3-2-1 :** 3 copies, sur 2 supports différents, dont 1 hors site\n\n**À retenir :** une sauvegarde jamais testée en restauration n'est pas fiable",
      difficulty: "intermediate",
      tags: ["sauvegarde", "incrémentielle", "différentielle", "3-2-1"]
    },
    {
      question: "Quelles précautions de sécurité appliquer avant d'intervenir dans un PC ?",
      answer: "**Électricité :**\n- Éteindre et débrancher l'appareil\n- Ne jamais ouvrir une alimentation ni un écran (condensateurs chargés)\n\n**Électricité statique (ESD) :**\n- Bracelet antistatique relié à la masse\n- Tapis antistatique\n- Composants rangés dans des sachets antistatiques\n- Tenir les cartes par les bords\n\n**Sécurité physique :**\n- Soulever avec les jambes, pas avec le dos\n- Retirer bijoux et accessoires métalliques\n- Extincteur CO2 pour un feu d'origine électrique, jamais d'eau\n\n**À retenir :** une humidité faible augmente le risque d'ESD",
      difficulty: "beginner",
      tags: ["ESD", "sécurité", "électricité", "procédures"]
    },
    {
      question: "Comment gérer l'alimentation électrique, l'environnement et l'élimination du matériel ?",
      answer: "**Alimentation électrique :**\n- Parasurtenseur : protège des surtensions\n- Onduleur (UPS) : batterie qui maintient le courant lors d'une coupure, le temps d'un arrêt propre\n\n**Climat :** température et humidité contrôlées, ventilation, dépoussiérage\n\n**Fiches de données de sécurité (SDS / MSDS) :** manipulation, stockage et élimination des produits (toner, batteries, produits de nettoyage)\n\n**Élimination :**\n- Batteries, écrans, cartouches : filières de recyclage dédiées (DEEE en France)\n- Supports de stockage : effacement sécurisé ou destruction physique avant mise au rebut",
      difficulty: "intermediate",
      tags: ["UPS", "SDS", "recyclage", "environnement"]
    },
    {
      question: "Que faire face à un incident de sécurité ou un contenu illégal, et quelles notions de licence connaître ?",
      answer: "**Réponse à incident :**\n1. Identifier, sans rien modifier\n2. Signaler selon la procédure de l'entreprise\n3. Préserver les preuves\n4. Documenter chaque manipulation : chaîne de traçabilité (chain of custody)\n\n**Licences :**\n- EULA : contrat d'utilisation accepté à l'installation\n- Licence par poste, par utilisateur ou de site\n- Open source : code consultable, conditions selon la licence (GPL, MIT)\n- Usage personnel vs commercial\n\n**Données réglementées :** données personnelles (RGPD), données de paiement (PCI DSS), données de santé",
      difficulty: "advanced",
      tags: ["incident", "chain of custody", "licences", "RGPD"]
    },
    {
      question: "Quels documents et outils de suivi utilise un technicien support ?",
      answer: "**Ticket :** description du problème, catégorie, priorité, escalade, étapes réalisées, résolution\n\n**Base de connaissances :** solutions documentées et réutilisables\n\n**Procédures (SOP) :** marches à suivre standard, par exemple l'arrivée ou le départ d'un salarié\n\n**Politique d'usage acceptable (AUP) :** ce que les utilisateurs ont le droit de faire avec le matériel\n\n**Gestion des actifs :** inventaire du matériel et des licences, étiquettes, affectations\n\n**Schémas réseau :** plan de l'infrastructure pour le dépannage",
      difficulty: "beginner",
      tags: ["ticketing", "documentation", "SOP", "procédures"]
    },
    {
      question: "Quelles règles de communication et de professionnalisme appliquer avec un utilisateur ?",
      answer: "**Communication :**\n- Écoute active, sans interrompre\n- Reformuler pour vérifier la compréhension\n- Éviter le jargon technique\n- Questions ouvertes, puis fermées pour cerner le problème\n\n**Professionnalisme :**\n- Ponctualité, et prévenir en cas de retard\n- Tenue adaptée\n- Pas de téléphone personnel pendant l'intervention\n- Ne pas consulter les fichiers personnels de l'utilisateur\n\n**Gestion des attentes :** annoncer un délai réaliste, proposer des options, faire un suivi après l'intervention",
      difficulty: "beginner",
      tags: ["communication", "professionnalisme", "support", "procédures"]
    },
    {
      question: "Quels sont les types de scripts courants et les risques associés ?",
      answer: "**Extensions à connaître :**\n- .bat : fichier batch Windows\n- .ps1 : PowerShell\n- .vbs : VBScript\n- .sh : script shell Linux / macOS\n- .js : JavaScript\n- .py : Python\n\n**Usages :** automatiser des tâches, redémarrer des machines, connecter des lecteurs réseau, installer des applications, lancer des sauvegardes\n\n**Risques :**\n- Introduire un malware\n- Modifier par erreur les réglages du système\n- Bloquer la machine (boucle infinie, ressources épuisées)\n\n**Bonne pratique :** tester le script sur une machine de test avant de le déployer",
      difficulty: "intermediate",
      tags: ["scripting", "PowerShell", "Bash", "automatisation"]
    }
  ]
};

// === CORRESPONDANCE AVEC LES DOMAINES DE L'EXAMEN V15 (220-1201 / 220-1202) ===

const TOPIC_DOMAINS: Record<string, string> = {
  "tcp/ip": "220-1201 · 2.0 Networking",
  "hardware": "220-1201 · 3.0 Hardware",
  "mobile": "220-1201 · 1.0 Mobile Devices",
  "os": "220-1202 · 1.0 Operating Systems",
  "security": "220-1202 · 2.0 Security",
  "virtualization": "220-1201 · 4.0 Virtualization & Cloud Computing",
  "procedures": "220-1202 · 4.0 Operational Procedures",
  "troubleshooting": "220-1201 · 5.0 Hardware & Network Troubleshooting / 220-1202 · 3.0 Software Troubleshooting",
};

const UNCOVERED_DOMAINS: string[] = [];

// === INTERFACES ===

interface FlashcardInput {
  topic: string;
  difficulty: "beginner" | "intermediate" | "advanced" | "all";
  certificationTarget?: string;
  count?: number;
  format?: "anki" | "markdown";
}

interface QuizInput {
  topic: string;
  questionCount?: number;
  difficulty?: string;
  includeExplanations?: boolean;
}

interface MindmapInput {
  centralConcept: string;
  depth?: number;
  exportPNG?: boolean;
}

// === CLASSE PRINCIPALE ===

class EducationContentServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: "education-content-generator",
        version: "2.3.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      const tools: Tool[] = [
        {
          name: "generate_flashcards",
          description: "Génère des flashcards CompTIA A+ V15 (220-1201 / 220-1202) avec contenu réel (TCP/IP, Hardware, OS, Security, Troubleshooting, Mobile, Virtualization & Cloud, Operational Procedures)",
          inputSchema: {
            type: "object",
            properties: {
              topic: {
                type: "string",
                description: "Sujet : 'tcp/ip', 'hardware', 'os', 'security', 'troubleshooting', 'mobile', 'virtualization', 'procedures'",
              },
              difficulty: {
                type: "string",
                enum: ["beginner", "intermediate", "advanced", "all"],
                description: "Niveau de difficulté",
                default: "all",
              },
              certificationTarget: {
                type: "string",
                description: "Certification visée (ex: 'CompTIA A+ 220-1201')",
                default: "CompTIA A+",
              },
              count: {
                type: "number",
                description: "Nombre de flashcards (max 50)",
                default: 15,
              },
              format: {
                type: "string",
                enum: ["anki", "markdown"],
                description: "Format export",
                default: "markdown",
              },
            },
            required: ["topic"],
          },
        },
        {
          name: "generate_quiz",
          description: "Crée un quiz CompTIA A+ avec QCM et explications",
          inputSchema: {
            type: "object",
            properties: {
              topic: {
                type: "string",
                description: "Domaine technique",
              },
              questionCount: {
                type: "number",
                description: "Nombre de questions",
                default: 10,
              },
              difficulty: {
                type: "string",
                enum: ["beginner", "intermediate", "advanced", "mixed"],
                description: "Niveau",
                default: "mixed",
              },
              includeExplanations: {
                type: "boolean",
                description: "Inclure explications détaillées",
                default: true,
              },
            },
            required: ["topic"],
          },
        },
        {
          name: "generate_mindmap",
          description: "Génère une mind map Mermaid pour concepts IT",
          inputSchema: {
            type: "object",
            properties: {
              centralConcept: {
                type: "string",
                description: "Concept central (ex: 'OSI Model', 'CPU Architecture')",
              },
              depth: {
                type: "number",
                description: "Profondeur (niveaux de branches)",
                default: 3,
              },
              exportPNG: {
                type: "boolean",
                description: "Générer PNG (nécessite mermaid-cli)",
                default: false,
              },
            },
            required: ["centralConcept"],
          },
        },
        {
          name: "list_topics",
          description: "Liste tous les sujets disponibles avec contenu pré-généré",
          inputSchema: {
            type: "object",
            properties: {},
          },
        },
      ];

      return { tools };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "generate_flashcards":
            return await this.generateFlashcards(args as unknown as FlashcardInput);
          case "generate_quiz":
            return await this.generateQuiz(args as unknown as QuizInput);
          case "generate_mindmap":
            return await this.generateMindmap(args as unknown as MindmapInput);
          case "list_topics":
            return await this.listTopics();
          default:
            throw new Error(`Outil inconnu: ${name}`);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        return {
          content: [
            {
              type: "text",
              text: `❌ Erreur: ${errorMessage}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  private async listTopics() {
    const topics = Object.keys(COMPTIA_A_PLUS_FLASHCARDS);
    const topicInfo = topics.map(topic => {
      const cards = COMPTIA_A_PLUS_FLASHCARDS[topic];
      const levels = {
        beginner: cards.filter(c => c.difficulty === "beginner").length,
        intermediate: cards.filter(c => c.difficulty === "intermediate").length,
        advanced: cards.filter(c => c.difficulty === "advanced").length,
      };
      return `**${topic}** (${TOPIC_DOMAINS[topic] ?? "domaine non défini"}) : ${cards.length} flashcards (${levels.beginner} débutant, ${levels.intermediate} intermédiaire, ${levels.advanced} avancé)`;
    });

    const total = topics.reduce((sum, topic) => sum + COMPTIA_A_PLUS_FLASHCARDS[topic].length, 0);

    return {
      content: [
        {
          type: "text",
          text: `📚 **Bibliothèque CompTIA A+ - ${total} flashcards totales**\n\n${topicInfo.join('\n')}\n\n✨ Objectifs CompTIA A+ V15 : Core 1 (220-1201) et Core 2 (220-1202)\n${UNCOVERED_DOMAINS.length > 0 ? `⚠️ Domaines sans flashcards pour l'instant : ${UNCOVERED_DOMAINS.join(', ')}` : "✅ Les 9 domaines V15 ont des flashcards"}\n\nUtilise generate_flashcards avec topic="tcp/ip", "hardware", "os", etc.`,
        },
      ],
    };
  }

  private async generateFlashcards(input: FlashcardInput) {
    const count = Math.min(input.count || 15, 50);
    const format = input.format || "markdown";
    const difficulty = input.difficulty || "all";

    if (!input.topic || input.topic.length < 2) {
      throw new Error("Le sujet doit contenir au moins 2 caractères");
    }

    // Normaliser le topic
    const normalizedTopic = input.topic.toLowerCase().replace(/\s+/g, "/").replace(/-/g, "/");
    
    // Récupérer flashcards depuis bibliothèque
    let flashcards = COMPTIA_A_PLUS_FLASHCARDS[normalizedTopic];
    let resolvedTopic = normalizedTopic;
    
    if (!flashcards || flashcards.length === 0) {
      // Topic non trouvé, chercher partial match
      const partialMatch = Object.keys(COMPTIA_A_PLUS_FLASHCARDS).find(key => 
        key.includes(normalizedTopic) || normalizedTopic.includes(key)
      );
      
      if (partialMatch) {
        flashcards = COMPTIA_A_PLUS_FLASHCARDS[partialMatch];
        resolvedTopic = partialMatch;
      } else {
        throw new Error(`Topic "${input.topic}" non trouvé. Topics disponibles: ${Object.keys(COMPTIA_A_PLUS_FLASHCARDS).join(', ')}`);
      }
    }

    // Filtrer par difficulté
    if (difficulty !== "all") {
      flashcards = flashcards.filter(card => card.difficulty === difficulty);
    }

    // Limiter au count demandé
    flashcards = flashcards.slice(0, count);

    if (flashcards.length === 0) {
      throw new Error(`Aucune flashcard trouvée pour ${input.topic} niveau ${difficulty}`);
    }

    // Formater sortie
    let output: string;
    let filename: string;

    if (format === "anki") {
      output = this.formatAnki(flashcards);
      filename = `flashcards_${this.sanitizeFilename(input.topic)}_${Date.now()}.txt`;
    } else {
      output = this.formatMarkdown(flashcards, input.topic, input.certificationTarget || "CompTIA A+", TOPIC_DOMAINS[resolvedTopic] ?? "domaine non défini");
      filename = `flashcards_${this.sanitizeFilename(input.topic)}_${Date.now()}.md`;
    }

    const outputPath = path.join(OUTPUT_DIR, "flashcards", filename);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, output, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ ${flashcards.length} flashcards générées avec succès !\n\n**Fichier :** ${outputPath}\n**Topic :** ${input.topic}\n**Niveau :** ${difficulty}\n**Certification :** ${input.certificationTarget || "CompTIA A+"}\n**Domaine V15 :** ${TOPIC_DOMAINS[resolvedTopic] ?? "domaine non défini"}\n\n📖 Utilise la méthode Leitner pour révision espacée optimale.`,
        },
      ],
    };
  }

  private formatAnki(flashcards: FlashcardData[]): string {
    return flashcards
      .map((card) => {
        const front = card.question.replace(/\n/g, "<br>");
        const back = card.answer.replace(/\n/g, "<br>");
        const tags = card.tags.join(" ");
        return `${front}\t${back}\t${tags}`;
      })
      .join("\n");
  }

  private formatMarkdown(flashcards: FlashcardData[], topic: string, certification: string, domain: string): string {
    const timestamp = new Date().toLocaleDateString("fr-FR", {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    let markdown = `# Flashcards - ${topic.toUpperCase()}\n\n`;
    markdown += `**Certification :** ${certification}\n`;
    markdown += `**Domaine V15 :** ${domain}\n`;
    markdown += `**Généré le :** ${timestamp}\n`;
    markdown += `**Nombre de cartes :** ${flashcards.length}\n\n`;
    markdown += `---\n\n`;

    flashcards.forEach((card, index) => {
      markdown += `## Carte ${index + 1} - ${card.difficulty.toUpperCase()}\n\n`;
      markdown += `### ❓ Question\n\n${card.question}\n\n`;
      markdown += `### ✅ Réponse\n\n${card.answer}\n\n`;
      markdown += `**🏷️ Tags :** ${card.tags.join(", ")}\n\n`;
      markdown += `---\n\n`;
    });

    markdown += `## 📚 Conseils d'utilisation\n\n`;
    markdown += `### Méthode Leitner (répétition espacée)\n\n`;
    markdown += `- **Cartes maîtrisées (>90%)** : Révision tous les 7 jours\n`;
    markdown += `- **Cartes moyennes (70-90%)** : Révision tous les 3 jours\n`;
    markdown += `- **Cartes difficiles (<70%)** : Révision quotidienne\n\n`;
    markdown += `### Ressources CompTIA A+\n\n`;
    markdown += `- Professor Messer (YouTube - gratuit)\n`;
    markdown += `- CompTIA A+ V15 Objectives 220-1201/220-1202 (PDF officiel)\n`;
    markdown += `- ExamCompass (quiz gratuits)\n`;
    markdown += `- Jason Dion (Udemy - pratique)\n\n`;

    return markdown;
  }

  private async generateQuiz(input: QuizInput) {
    const count = Math.min(input.questionCount || 10, 50);

    const quiz = `# Quiz CompTIA A+ : ${input.topic}\n\n**Questions :** ${count}\n**Niveau :** ${input.difficulty || "mixed"}\n**Explications :** ${input.includeExplanations ? "Oui" : "Non"}\n\n---\n\n*Quiz en cours de développement - Fonctionnalité disponible prochainement*\n`;

    const filename = `quiz_${this.sanitizeFilename(input.topic)}_${Date.now()}.md`;
    const outputPath = path.join(OUTPUT_DIR, "quiz", filename);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, quiz, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Template quiz généré !\n\nFichier: ${outputPath}\n\n*Contenu détaillé en développement - Les flashcards sont déjà complètement fonctionnelles !*`,
        },
      ],
    };
  }

  private async generateMindmap(input: MindmapInput) {
    const depth = Math.min(input.depth || 3, 5);

    const mermaidCode = `mindmap
  root((${input.centralConcept}))
    Composant 1
      Détail A
      Détail B
    Composant 2
      Détail C
      Détail D
    Composant 3
      Détail E
      Détail F`;

    const filename = `mindmap_${this.sanitizeFilename(input.centralConcept)}_${Date.now()}.mmd`;
    const outputPath = path.join(OUTPUT_DIR, "mindmaps", filename);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });
    await fs.writeFile(outputPath, mermaidCode, "utf-8");

    return {
      content: [
        {
          type: "text",
          text: `✅ Mind map généré !\n\nFichier: ${outputPath}\n\n\`\`\`mermaid\n${mermaidCode}\n\`\`\`\n\nVisualisez avec: https://mermaid.live`,
        },
      ],
    };
  }

  private sanitizeFilename(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "")
      .substring(0, 50);
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("Education Content Generator v2.3 MCP server running on stdio");
  }
}

const server = new EducationContentServer();
server.run().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
