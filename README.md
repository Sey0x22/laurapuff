# pour Laura — site anti-puff

Un site stylé, moderne (esthétique 2026), conçu pour parler à une ado de 17 ans
des dangers réels des puffs vs cigarettes, de l'addiction à la nicotine, et avec
un tracker de jours sans puff (sauvegardé localement sur son téléphone).

100 % statique : HTML / CSS / JS vanilla, **aucune dépendance**, aucun build.

---

## 🚀 Déploiement sur Render (gratuit, 24/7, ne s'éteint jamais)

> Important : les **Static Sites** Render sont **toujours en ligne**, gratuits,
> et **ne se mettent JAMAIS en veille** (contrairement aux Web Services
> gratuits qui dorment au bout de 15 min). C'est ce qu'on veut.

### Méthode A — via GitHub (recommandé, 2 min)

1. Crée un repo GitHub (public ou privé) et push ces fichiers :
   ```bash
   git init
   git add .
   git commit -m "site pour Laura"
   git branch -M main
   git remote add origin https://github.com/<ton-user>/<ton-repo>.git
   git push -u origin main
   ```
2. Va sur [https://dashboard.render.com](https://dashboard.render.com) → **New** → **Static Site**.
3. Connecte ton repo GitHub.
4. Render détecte automatiquement le fichier `render.yaml` → clique **Apply**.
   - Ou si tu préfères config manuelle :
     - **Build Command** : (laisse vide)
     - **Publish Directory** : `./`
5. Clique **Create Static Site**. C'est en ligne en ~30 sec.
6. Tu obtiens une URL du type `https://pour-laura.onrender.com` — partage-la à Laura.

### Méthode B — Drag & drop (encore plus simple, sans Git)

1. Va sur [https://dashboard.render.com](https://dashboard.render.com) → **New** → **Static Site**.
2. Choisis **Deploy without Git** (zip upload).
3. Zippe le dossier (les 4 fichiers à la racine du zip) et upload.
4. Idem : URL en `.onrender.com`, online 24/7, gratuit.

---

## 🔧 Tester en local

Aucune installation nécessaire. Soit :

- Double-clique `index.html` (ouvre dans le navigateur)
- Ou lance un petit serveur :
  ```powershell
  # Python
  python -m http.server 8000
  # → http://localhost:8000
  ```

---

## 📁 Structure

```
.
├── index.html       # le site complet
├── styles.css       # design 2026 (dark, gradients, glassmorphism, bento)
├── script.js        # animations, compteurs, tracker localStorage, confetti
├── render.yaml      # config déploiement Render
└── README.md        # ce fichier
```

---

## ✏️ Personnaliser

- **Changer le prénom** : remplace `Laura` dans `index.html` (3 occurrences principales).
- **Changer les estimations du tracker** : en haut de `script.js`,
  les constantes `PUFFS_PER_WEEK`, `PRICE_PER_PUFF`, `NICOTINE_PER_PUFF_MG`.
- **Ajouter une section** : copie un bloc `<section class="section">` existant dans `index.html`.

---

## 📚 Sources & véracité du contenu

Les chiffres cités sont issus de :
- Santé publique France (SPF) — données vapotage adolescents 2023-2024
- OMS — rapport sur les e-cigarettes 2024
- INSERM — dossier nicotine & cerveau adolescent
- Tabac Info Service (39 89)
- ANSES — composition des e-liquides

Les ordres de grandeur (1 puff ≈ 600 bouffées ≈ équivalent ~2 paquets en
nicotine selon la concentration) sont conformes aux études INPES/SPF sur les
puffs jetables type Elf Bar / Geek Bar.

---

## 💜 Note

Pas un site moralisateur. Pas un site d'adulte qui fait la leçon. Juste les
faits, présentés avec respect, dans une esthétique qui parle à une génération
qui scroll Insta et TikTok.

Si Laura tombe dessus, qu'au moins elle ait toutes les cartes en main.
