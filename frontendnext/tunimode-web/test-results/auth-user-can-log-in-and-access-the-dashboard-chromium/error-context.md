# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - heading "Espace protégé" [level=1] [ref=e3]
    - paragraph [ref=e4]: Connectez-vous pour accéder à cette section.
    - generic [ref=e5]:
      - link "Connexion" [ref=e6] [cursor=pointer]:
        - /url: /auth/login
      - link "Créer un compte" [ref=e7] [cursor=pointer]:
        - /url: /auth/register
  - button "Open Next.js Dev Tools" [ref=e13] [cursor=pointer]:
    - generic [ref=e16]:
      - text: Compiling
      - generic [ref=e17]:
        - generic [ref=e18]: .
        - generic [ref=e19]: .
        - generic [ref=e20]: .
  - alert [ref=e21]
```