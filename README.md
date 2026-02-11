# 🎬 WatchList - Movie & TV Show Tracker

A personal entertainment tracker where users can manage what they want to watch and what they've already seen. Built and integrated with the OMDB API.

## 📋 Table of Contents

- [Features](#features)
- [Demo](#demo)
- [Installation](#installation)
- [Usage](#usage)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [API Integration](#api-integration)
- [Learning Outcomes](#learning-outcomes)
- [Future Enhancements](#future-enhancements)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Functionality

- **User Authentication**
  - JWT-style token-based authentication
  - Login and signup functionality
  - Secure password handling
  - Multi-user support with isolated data

- **Movie & TV Show Search**
  - Real-time search using OMDB API
  - Detailed movie information (title, year, plot, poster, genre)
  - Search results with rich metadata

- **Watchlist Management**
  - **Want to Watch List** - Track titles you plan to watch
  - **Watched List** - Keep record of completed titles
  - Easy movement between lists
  - One-click add/remove functionality

- **Rating & Review System**
  - 5-star rating system for watched content
  - Personal notes and reviews
  - Edit notes anytime
  - Persistent storage of ratings

- **Advanced Filtering & Sorting**
  - Filter by genre
  - Sort by:
    - Date Added (newest/oldest)
    - Rating (highest/lowest)
    - Title (A-Z)

- **Statistics Dashboard**
  - Total movies watched counter
  - Want to Watch list count
  - Average rating calculation
  - Top 5 genres with visual progress bars
  - Data visualization

## 🎮 Demo

### Quick Start
1. Sign up with any email and password
2. Search for movies (try "Matrix", "Inception", "Avatar")
3. Add movies to your lists
4. Rate and review watched movies
5. Explore your statistics

### Test Credentials
You can create any account - no real email required!
- Email: `demo@test.com`
- Password: `password123`

##  Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Modern web browser


```bash
git clone https://github.com/yourusername/watchlist-app.git
cd watchlist-app
