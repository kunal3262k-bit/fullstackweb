# AWS Amplify Gen 2 Fullstack App (Next.js + Cognito + DynamoDB)

Fullstack Next.js (App Router) application built with **AWS Amplify Gen 2** for the AWS Free Tier **$20 AWS Amplify credit** task.

## Architecture
- **Frontend & Hosting:** Next.js 15 App Router on AWS Amplify Hosting (`WEB_COMPUTE` SSR)
- **Authentication:** Amazon Cognito (email sign-up & sign-in via `@aws-amplify/ui-react` `<Authenticator>`)
- **Backend API & Database:** AWS AppSync GraphQL + Amazon DynamoDB (`Task` model with `allow.owner()` per-user authorization)
- **CI/CD:** `amplify.yml` runs `ampx pipeline-deploy` for the backend and `next build` for the frontend

## Deploy to AWS Amplify (Earn $20 Credit)
1. Create a new repository on GitHub (e.g. `aws-amplify-fullstack`).
2. Push this project to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/aws-amplify-fullstack.git
   git push -u origin main
   ```
3. Open **AWS Console → AWS Amplify → Create new app** (or **Host web app**).
4. Choose **GitHub**, authorize AWS Amplify, and select your repository and `main` branch.
5. Keep the detected `amplify.yml` build settings and click **Save and deploy**.
6. Wait for the backend (`ampx pipeline-deploy`) and frontend (`next build`) stages to turn green, then open the generated `https://main.<app-id>.amplifyapp.com` URL and sign up with an email to test creating/updating/deleting tasks.
