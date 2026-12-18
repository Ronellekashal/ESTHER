# 💍 WEDDING ELEGANCE

**« Deux cœurs, une histoire, une éternité. »**

Plateforme web complète de gestion, d'organisation et de célébration d'un mariage (Mariage civil, Mariage religieux et Soirée **BLACK ELEGANCE**), entièrement en français, propulsée par **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage)**, **React PDF**, **Recharts** et l'**API officielle WhatsApp Business Platform (Meta)**.

---

## 🚀 Installation rapide

1. **Installer les dépendances** :
   ```bash
   npm install
   ```
2. **Configurer les variables d'environnement** :
   ```bash
   cp .env.example .env.local
   ```
   Renseignez vos clés Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) et vos clés Meta WhatsApp Business Platform.
3. **Initialiser PostgreSQL sur Supabase** :
   Exécutez dans l'éditeur SQL de Supabase, dans l'ordre :
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_functions.sql`
   - `supabase/migrations/0003_storage_buckets.sql`
   - `supabase/seed.sql`
   - `supabase/migrations/0004_civil_wedding_date.sql`
   - `supabase/migrations/0005_update_ceremony_schedule.sql`
   - `supabase/migrations/0006_update_first_meeting.sql`
   - `supabase/migrations/0007_initial_event_photos.sql`
4. **Créer le premier compte Super Administrateur** :
   - Créez un utilisateur dans **Supabase Auth > Users** et insérez son profil dans `public.users` avec `role = 'super_admin'`.
   - Définissez un mot de passe sécurisé pour ce compte dans Supabase Auth; la page `/admin/connexion` utilise l'adresse e-mail et ce mot de passe.
5. **Lancer en développement** :
   ```bash
   npm run dev
   ```

---

## 🧪 Tests et vérifications

```bash
npm run typecheck
npm test
npm run build
```

---

## 🌐 Déploiement en production (Vercel + Supabase)

La galerie lit les photos originales dans `img/Hervé & Esther` sans les recopier ni les modifier. Pour un hébergement distant, ce dossier doit être disponible sur le serveur; pour Vercel, stockez plutôt cette collection dans Supabase Storage ou un stockage d'images adapté.

1. Connectez votre dépôt Git à **Vercel**.
2. Ajoutez toutes les variables de `.env.example` dans **Vercel > Settings > Environment Variables**.
3. Configurez votre domaine personnalisé avec HTTPS automatique sur Vercel.
4. Dans **Meta for Developers > WhatsApp > Configuration**, configurez le webhook :
   - URL : `https://votre-domaine.fr/api/webhooks/whatsapp`
   - Jeton de vérification : valeur de `WHATSAPP_WEBHOOK_VERIFY_TOKEN`
   - Abonnez-vous au champ `messages`.
