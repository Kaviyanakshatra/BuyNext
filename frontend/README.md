# BuyNext – Full Stack E-Commerce Application

BuyNext is a full-stack e-commerce web application developed using React, Spring Boot, and MySQL. It provides a smooth online shopping experience with product browsing, cart management, wishlist, secure authentication, and order management.
## Homepage Preview
![BuyNext Homepage](buynext-homepage.png)



## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- Maven

### Database & Services
- MySQL
- Cloudinary
- REST API

## Features

- User Registration and Login
- Product Listing and Product Details
- Product Search and Category Filtering
- Shopping Cart Management
- Wishlist Management
- Checkout and Order Placement
- My Orders
- Customer Profile Management
- Product Reviews and Ratings
- Admin Login and Dashboard
- Admin Product Management
- Admin Order Management
- Product Image Upload using Cloudinary
- Responsive User Interface

## Project Structure

```text
BuyNext/
├── backend/
│   └── backend/
│       ├── src/
│       └── pom.xml
└── frontend/
    ├── public/
    ├── src/
    │   ├── pages/
    │   ├── assets/
    │   ├── App.jsx
    │   └── main.jsx
    ├── package.json
    └── README.md
```

## How to Run the Project

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

### Backend

Open the backend project in IntelliJ IDEA and configure the required database and Cloudinary environment variables.

Run the `BackendApplication.java` file.

Backend URL: http://localhost:8080

## Database Configuration

Create a MySQL database named:

`buynext_db`

Configure the required environment variables:

- DB_URL
- DB_USERNAME
- DB_PASSWORD
- ADMIN_EMAIL
- ADMIN_PASSWORD
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET

Keep private credentials outside the Git repository.

## Developer

Developed as a Full Stack E-Commerce Project using React, Spring Boot, and MySQL.