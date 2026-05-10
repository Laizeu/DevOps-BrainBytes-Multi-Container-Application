# 🚀 BrainBytes Multi-Container Application with AI Integration  

This project demonstrates a full **multi-container web application using Docker Compose**, consisting of a **Next.js frontend**, **Node.js backend API**, and **MongoDB database**, with an additional integration of a **basic AI response system using Hugging Face API**.  

---  

## 📌 Project Overview  

The system is designed as a simple AI-powered tutoring platform prototype called **BrainBytes**, showcasing how modern applications can be containerized and connected using Docker.  

### 🧩 Architecture Includes:  

- 🖥️ **Frontend**: Next.js application (UI layer)  
- ⚙️ **Backend**: Node.js + Express API (business logic + AI integration)  
- 🗄️ **Database**: MongoDB (data persistence)  
- 🤖 **AI Integration**: Hugging Face Inference API  
- 🐳 **Containerization**: Docker + Docker Compose  

---  

## 🎯 Learning Objectives  

By completing this project, you will understand:  

- How to define and manage multi-container applications using Docker Compose  
- How frontend, backend, and database containers communicate  
- How to configure Docker networking between services  
- How to implement persistent storage using Docker volumes  
- How to integrate a basic AI API into a backend service  

---  

## 📦 Prerequisites  

Before running this project, ensure you have:

- Docker Desktop installed and running  
- Basic understanding of Docker concepts (images, containers, volumes, networks)  
- Node.js installed (for local development if needed)  
- VS Code or any code editor  

---  

## 🏗️ System Architecture

Frontend (Next.js)  
↓  
Backend API (Node.js + Express)  
↓  
Hugging Face API (AI Response Layer)  
↓  
MongoDB Database (Persistent Storage)  

---  

## 🐳 Docker Services  

This project uses Docker Compose to manage three main services:  

### 1. Frontend Container  
- Built with Next.js  
- Handles user interface and chat interaction  

### 2. Backend Container  
- Built with Node.js + Express  
- Handles API requests and AI processing logic  
- Connects to Hugging Face API for AI responses  

### 3. MongoDB Container  
- Stores user messages and chat history  
- Uses Docker volume for persistent storage  

---

## 🤖 AI Integration (Hugging Face API)  

This project uses the **Hugging Face Inference API** to simulate AI responses.  

### Why Hugging Face?  

- Free tier available for development use  
- No need to train or host your own model  
- Easy REST API integration  
- Supports multiple open-source AI models  

### Important Notes:  

- API key is required (stored in environment variables)  
- No hardcoded credentials inside containers  
- External API calls require internet access  
- Slight latency is expected due to network requests  

---

## ⚙️ Setup Instructions  

### 1. Clone the repository  
```bash
git clone https://github.com/your-username/brainbytes-multi-container.git  
cd brainbytes-multi-container
```

### 2. Create environment variables  

Create a .env file inside the backend folder:  

HUGGINGFACE_API_KEY=your_api_key_here
MONGO_URI=mongodb://mongo:27017/brainbytes

### 3. Build and run containers  
docker-compose up --build  

### 4. Access the application  
Frontend: http://localhost:3000  
Backend API: http://localhost:5000  
MongoDB: Running in container (port 27017)  

## 💾 Data Persistence  

MongoDB uses Docker volumes to ensure data is not lost when containers stop or restart.  

## 🔗 API Endpoints (Backend)  

Chat with AI  
```bash
POST /api/messages  
```

```bash
Request Body:  
{  
  "text": "Hello AI"  
}  
```

```bash
Response:  
{  
  "response": "AI-generated reply from Hugging Face"  
}  
```

## 🧠 Key Features  

Real-time chat interface  
AI-powered responses using Hugging Face  
Persistent message storage with MongoDB  
Fully containerized architecture  
Scalable multi-service setup  

## ⚠️ Important Considerations  

API keys must never be exposed in the frontend  
Hugging Face API has rate limits on free tier  
Containers must be properly networked via Docker Compose  
External API calls depend on internet connectivity  

## 🚀 Future Improvements  

Add authentication system (JWT)  
Replace Hugging Face with local LLM (LLaMA / Mistral)  
Add message streaming responses  
Improve UI with chat history sidebar  
Deploy using cloud services (AWS / Render / Railway)  

## 👨‍💻 Author

Developed as part of an Applications Development and Emerging Technologies activity focusing on:  

Containerization  
Microservices architecture  
AI integration in web applications  

## 📄 License

This project is for educational purposes only.  
