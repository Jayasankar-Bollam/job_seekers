# Interview AI – Resume Analyzer

An AI-powered resume analysis and interview preparation application that helps job seekers understand how well their resume matches a job description and prepare for interviews.

## About the Project

Finding a job is not just about having a good resume. Your resume should also match the requirements of the position you're applying for.

I built **Interview AI** to make this process easier. Users can upload their resume, provide a job description, and add a short description about themselves. The application uses AI to analyze the information, calculate a compatibility score, identify missing skills, and generate personalized interview questions.

The main idea behind this project was to build something practical that job seekers can actually use during their job preparation.

## Live Demo

- **Frontend:** https://interview-ai-resume.vercel.app
- **Backend:** https://interview-ai-resume-kf5m.onrender.com

## Features

- **Resume Upload:** Upload your resume and use it for AI-powered analysis.
- **Job Description Analysis:** Compare your resume against a specific job description.
- **Match Score:** Get an estimated compatibility score based on your resume and the job requirements.
- **Skill Gap Analysis:** Identify skills and qualifications that are missing or need improvement.
- **Personalized Interview Questions:** Generate interview questions based on your resume and the target job.

- **AI-Powered Feedback:** Get suggestions to improve your resume and interview preparation.
- **Authentication:** Secure user registration and login using JWT authentication.
- **PDF Generation:** Generate and download analysis results as PDF documents.

## Tech Stack

**Frontend**
- React.js
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**AI Integration**
- Google Gemini API

**Other Tools**
- JWT Authentication
- Puppeteer (PDF generation)
- REST APIs
- Git and GitHub

## How It Works

The application follows a simple workflow:

1. The user registers or logs into the application.
2. The user uploads their resume.
3. The user enters the job description they want to apply for.
4. The user provides a short self-description.
5. The backend processes the submitted information.
6. The Gemini API analyzes the resume against the job requirements.
7. The application displays the match score, skill gaps, and personalized interview questions.
8. The user can review the results and generate a PDF report.

## Project Structure

```text
Interview-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   └── package.json
│
├── backend/
│   ├── routes/
│   ├── models/
│   ├── controllers/
│   ├── middleware/
│   ├── config/
│   ├── server.js
│   └── package.json
│
└── README.md
```

*Note: Adjust the folder names above if your actual repository structure differs.*

## Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Jayasankar-Bollam/interview-AI.git
```

### 2. Install Dependencies

For the frontend:

```bash
cd frontend
npm install
```

For the backend:

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Add any other environment variables required by your application.

### 4. Start the Backend

```bash
npm run dev
```

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

The application should now be available at your local development URL.

## What I Learned

Building this project helped me understand how different parts of a full-stack application work together.

Some of the important things I worked on:

- Connecting React frontend components with Express backend APIs.
- Integrating the Gemini API into a real-world application.
- Working with MongoDB to manage user-related data.
- Implementing JWT-based authentication.
- Handling resume uploads and processing user inputs.
- Generating PDF reports using Puppeteer.
- Managing frontend and backend deployment.
- Debugging authentication and CORS issues in production.

## Challenges

One of the challenging parts was connecting the AI functionality with the backend and making sure the generated results were useful and relevant to the provided job description.

I also faced some deployment-related issues, particularly with authentication tokens and CORS configuration between the frontend and backend. Working through these issues helped me understand the difference between local development and production environments.

## Future Improvements

There are several things I would like to improve in the future:

- Add support for multiple resume formats.
- Improve resume scoring with more detailed evaluation criteria.
- Add resume improvement suggestions.
- Maintain interview history for each user.
- Introduce mock interview sessions with AI.
- Add more detailed skill-based recommendations.

## Author

**Jayasankar Bollam**

- GitHub: https://github.com/Jayasankar-Bollam
- Portfolio: https://jayasankar.me/

---

*Built as a hands-on full-stack project to explore how AI can make resume analysis and interview preparation more useful for job seekers.*