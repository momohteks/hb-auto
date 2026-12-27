# HB AUTO — Site de petites annonces automobiles

Site web moderne (Bento Design / Material Design 3) pour le garage **HB AUTO**, multilingue (**FR / EN / SL / SR**), avec deux thèmes d'accent (**bleu électrique** et **rouge sport**), espace d'administration complet, double prix **HT / TTC**, contact **Email / Téléphone / WhatsApp**, abonnement aux alertes email et déploiement **Docker**.

## Fonctionnalités

- **Catalogue public responsive** : recherche, filtres carburant/statut, badges (*Disponible*, *Réservé*, *Vendu*, *TVA récupérable*).
- **Fiche véhicule détaillée** : galerie photo, caractéristiques techniques, double affichage **Prix TTC / HT**, boutons **Appeler** / **WhatsApp** et formulaire de contact email (avec honeypot anti-spam).
- **Multilingue** : sélecteur **FR / EN / SL / SR**.
- **Thème au choix** : bascule instantanée entre **Bleu électrique** (`#2563EB`) et **Rouge sport** (`#DC2626`).
- **Espace Admin (`/admin`)** :
  - Gestion complète des annonces (CRUD), upload multiple de photos, calcul automatique **HT ↔ TTC** selon le taux de TVA configuré.
  - Envoi d'alertes email aux abonnés (manuel par annonce ou automatique à la publication).
  - Consultation des abonnés email (avec désinscription en un clic) et des messages reçus.
  - **Paramètres** : taux de TVA (20 % par défaut), thème par défaut, mode d'alerte email, coordonnées (tél, WhatsApp, email, adresse), configuration **SMTP** (Gmail par défaut ou autre serveur + bouton de test).

## CI/CD GitHub Actions & Déploiement via Dockhand

1. Créez un dépôt GitHub et poussez ce projet sur la branche `main`.
2. Le workflow [`.github/workflows/docker.yml`](.github/workflows/docker.yml) construit automatiquement l'image Docker et la publie sur `ghcr.io/<votre-utilisateur>/hb-auto:latest`.
3. Sur votre serveur Docker, configurez la pile dans **Dockhand** avec :
   - Le `docker-compose.yml` (en remplaçant `YOUR_GITHUB_USER` par votre nom d'utilisateur GitHub).
   - Un fichier `.env` basé sur `.env.example`.
   - Un volume persistant `./data:/app/data` (contenant les annonces, réglages, abonnés, messages et photos uploadées).
4. Pour mettre à jour, tirez simplement la nouvelle image manuellement depuis **Dockhand** et redémarrez le conteneur : vos données dans `./data` sont conservées.
