# Expense Tracker

A simple browser-based Expense Tracker built using HTML, CSS, JavaScript, Chart.js and LocalStorage.

## Features

- User registration, login and logout
- Add, edit and delete expenses
- Expense categories: Food, Transport, Shopping, Bills, Entertainment and Others
- Set a personal budget
- View total expenses, transaction count and remaining budget
- Budget usage progress and warning messages
- View recent transactions
- Search and filter transactions by category and date
- Pie chart showing category-wise expenses
- Monthly and yearly expense analytics
- Responsive layout for desktop and mobile screens

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Browser LocalStorage
- Chart.js

## How to Run

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Register an account and log in.
4. Add expenses and set your budget.

For the password hashing feature, use HTTPS (such as GitHub Pages) or run the project through a local development server.

## Data Storage and Privacy

This is a front-end demonstration project. User accounts, budgets and expenses are stored in the browser's LocalStorage. Data is specific to the browser and device and is not synchronized to a server.

Passwords are hashed in the browser before being stored, but this is **not production-grade authentication**. A real application should use a secure backend, server-side password hashing and proper session management. Do not use real or sensitive personal information with this demo.

Clearing browser data may remove the stored project data. Use the same browser and device to access your saved data.

## Project Structure

```text
Expense-Tracker/
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── transactions.html
├── analytics.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

## Hosting

This project can be hosted as a static website using GitHub Pages:

1. Push the project files to a GitHub repository.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select the `main` branch and `/ (root)` folder.
5. Save and open the published URL after deployment completes.

## License

You may add a license if you want others to reuse or contribute to this project.
