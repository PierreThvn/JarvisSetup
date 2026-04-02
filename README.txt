JARVIS DASHBOARD V2
===================

Fichiers principaux :
- index.html
- styles.css
- script.js

Backend IA (exemple) :
- server-example.js
- package.json

UTILISATION FRONTEND
--------------------
1. Ouvrir index.html dans un navigateur.
2. Mot de passe par défaut : jarvis
3. Modifier ensuite APP_PASSWORD dans script.js.

FONCTIONS V2
------------
- écran de connexion + séquence d'initialisation
- UI plus poussée style JARVIS / Iron Man
- météo locale
- heure et date temps réel
- raccourcis configurables
- actualités espace / F1 / comics
- calculatrice
- classements F1 pilotes / constructeurs
- bloc-notes
- planning rapide local
- mode édition avec déplacement des widgets
- réglages locaux
- bloc IA prêt pour backend sécurisé

BACKEND OPENAI (EXEMPLE)
------------------------
1. Ouvrir un terminal dans le dossier.
2. Installer les dépendances : npm install
3. Définir la variable d'environnement OPENAI_API_KEY
4. Lancer : npm start
5. Dans l'interface, activer "Utiliser le backend"
6. Vérifier que l'URL backend dans les réglages est bien :
   http://localhost:3000/api/chat

NOTE
----
Ne mettez jamais votre clé OpenAI directement dans le frontend JavaScript.
