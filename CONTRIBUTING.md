# Contributing to FoodieHub

Thank you for your interest in contributing to **FoodieHub**!

## Development Workflow

1. Fork the repository and clone it locally.
2. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. Copy `.env.example` to `.env` and configure local environment variables.
4. Install dependencies in both `backend/` and `frontend/`:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
5. Write clean, modular code following the existing patterns.
6. Add or update unit/integration tests for your changes.
7. Run linting and tests before committing:
   ```bash
   cd backend && npm run lint && npm test
   cd ../frontend && npm run lint && npm test
   ```
8. Commit using conventional commit messages (e.g., `feat: add review rating filter`, `fix: handle empty cart checkout`).
9. Open a Pull Request targeting `main`.

## Security Rules

- Never commit `.env` files, API keys, SSH keys, or passwords.
- Always use parameterized SQL queries.
- Validate all user inputs at the API boundary.
