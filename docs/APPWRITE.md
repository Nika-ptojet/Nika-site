# Appwrite — configuration NIKA DECO

## 1. Clé API temporaire
Console Appwrite → Overview → Integrations → API keys → Create. Scopes : `databases.read/write`, `tables.read/write`,
`columns.read/write`, `indexes.read/write`, `buckets.read/write`. Supprimer la clé après usage.

## 2. Lancer le script
```bash
export APPWRITE_ENDPOINT="https://fra.cloud.appwrite.io/v1"
export APPWRITE_PROJECT_ID="6b16cc85001ccfd06c54"
export APPWRITE_DATABASE_ID="<ID de votre base existante>"
node scripts/setupAppwrite.mjs --dry     # contrôle seulement
read -rsp "Clé API temporaire : " APPWRITE_API_KEY; export APPWRITE_API_KEY; echo
node scripts/setupAppwrite.mjs
unset APPWRITE_API_KEY
```

## 3. À faire à la main dans la console
- **Auth → Create user** (e-mail + mot de passe de la gérante/assistant), puis dans la fiche de l'utilisateur ajouter le **label `admin`**.
- **Overview → Add platform → Web** : `localhost` (développement) et le domaine Netlify (`xxx.netlify.app`), sinon le navigateur est bloqué (CORS).
- **Auth → Security** : désactiver les inscriptions publiques si l'option est active.

## Offre gratuite
Une seule base et un seul bucket (`nika-files`) : le script réutilise la base existante. Pour la galerie, l'admin envoie ses
fichiers avec la permission `read("any")` sur chaque fichier ; les fichiers des clients restent lisibles par l'admin seulement.
