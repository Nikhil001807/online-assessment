from fastapi import FastAPI, APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    password_hash: str
    name: str
    role: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    role: str

class UserLogin(BaseModel):
    email: str
    password: str
    role: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    role: str

class Exam(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    subject: str
    exam_date: datetime
    duration: int
    passing_marks: int
    total_marks: int
    instructions: str
    questions: List[str]
    status: str = "draft"
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExamCreate(BaseModel):
    title: str
    subject: str
    exam_date: str
    duration: int
    passing_marks: int
    total_marks: int
    instructions: str
    questions: List[str]

class ExamResponse(BaseModel):
    id: str
    title: str
    subject: str
    exam_date: datetime
    duration: int
    passing_marks: int
    total_marks: int
    instructions: str
    questions: List[str]
    status: str
    created_at: datetime

class Question(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    question_text: str
    options: List[str]
    correct_answer: str
    difficulty: str
    subject: str
    marks: int = 1
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class QuestionCreate(BaseModel):
    question_text: str
    options: List[str]
    correct_answer: str
    difficulty: str
    subject: str
    marks: int = 1

class QuestionResponse(BaseModel):
    id: str
    question_text: str
    options: List[str]
    correct_answer: str
    difficulty: str
    subject: str
    marks: int

class AIQuestionRequest(BaseModel):
    subject: str
    difficulty: str
    question_count: int
    question_type: str = "MCQ"

class Result(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    exam_id: str
    student_id: str
    answers: dict
    score: int
    total_marks: int
    percentage: float
    status: str
    submitted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SubmitExam(BaseModel):
    exam_id: str
    answers: dict

class ResultResponse(BaseModel):
    id: str
    exam_id: str
    student_id: str
    score: int
    total_marks: int
    percentage: float
    status: str
    submitted_at: datetime
    answers: dict

def create_token(data: dict):
    return jwt.encode(data, SECRET_KEY, algorithm=ALGORITHM)

def verify_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except:
        return None

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return UserResponse(**user)

@api_router.post("/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        password_hash=pwd_context.hash(user_data.password),
        name=user_data.name,
        role=user_data.role
    )
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.users.insert_one(doc)
    return UserResponse(**user.model_dump())

@api_router.post("/auth/login")
async def login(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email, "role": login_data.role}, {"_id": 0})
    if not user or not pwd_context.verify(login_data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token({"user_id": user["id"], "role": user["role"]})
    return {"token": token, "user": UserResponse(**user).model_dump()}

@api_router.get("/admin/dashboard")
async def admin_dashboard(current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_exams = await db.exams.count_documents({})
    total_students = await db.users.count_documents({"role": "student"})
    ongoing_exams = await db.exams.count_documents({"status": "published"})
    completed_exams = await db.results.count_documents({})
    
    recent_exams = await db.exams.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    
    return {
        "total_exams": total_exams,
        "total_students": total_students,
        "ongoing_exams": ongoing_exams,
        "completed_exams": completed_exams,
        "recent_exams": recent_exams
    }

@api_router.post("/exams", response_model=ExamResponse)
async def create_exam(exam_data: ExamCreate, current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    exam = Exam(
        title=exam_data.title,
        subject=exam_data.subject,
        exam_date=datetime.fromisoformat(exam_data.exam_date),
        duration=exam_data.duration,
        passing_marks=exam_data.passing_marks,
        total_marks=exam_data.total_marks,
        instructions=exam_data.instructions,
        questions=exam_data.questions,
        created_by=current_user.id
    )
    doc = exam.model_dump()
    doc['exam_date'] = doc['exam_date'].isoformat()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.exams.insert_one(doc)
    return ExamResponse(**exam.model_dump())

@api_router.get("/exams", response_model=List[ExamResponse])
async def get_exams(current_user: UserResponse = Depends(get_current_user)):
    if current_user.role == "admin":
        exams = await db.exams.find({}, {"_id": 0}).to_list(100)
    else:
        exams = await db.exams.find({"status": "published"}, {"_id": 0}).to_list(100)
    
    for exam in exams:
        if isinstance(exam.get('exam_date'), str):
            exam['exam_date'] = datetime.fromisoformat(exam['exam_date'])
        if isinstance(exam.get('created_at'), str):
            exam['created_at'] = datetime.fromisoformat(exam['created_at'])
    return exams

@api_router.get("/exams/{exam_id}", response_model=ExamResponse)
async def get_exam(exam_id: str, current_user: UserResponse = Depends(get_current_user)):
    exam = await db.exams.find_one({"id": exam_id}, {"_id": 0})
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    
    if isinstance(exam.get('exam_date'), str):
        exam['exam_date'] = datetime.fromisoformat(exam['exam_date'])
    if isinstance(exam.get('created_at'), str):
        exam['created_at'] = datetime.fromisoformat(exam['created_at'])
    return ExamResponse(**exam)

@api_router.put("/exams/{exam_id}/publish")
async def publish_exam(exam_id: str, current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.exams.update_one({"id": exam_id}, {"$set": {"status": "published"}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Exam not found")
    return {"message": "Exam published successfully"}

@api_router.post("/questions", response_model=QuestionResponse)
async def create_question(question_data: QuestionCreate, current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    question = Question(**question_data.model_dump())
    doc = question.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.questions.insert_one(doc)
    return QuestionResponse(**question.model_dump())

@api_router.get("/questions", response_model=List[QuestionResponse])
async def get_questions(current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    questions = await db.questions.find({}, {"_id": 0}).to_list(1000)
    return questions

@api_router.get("/questions/{question_id}", response_model=QuestionResponse)
async def get_question(question_id: str, current_user: UserResponse = Depends(get_current_user)):
    question = await db.questions.find_one({"id": question_id}, {"_id": 0})
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")
    return QuestionResponse(**question)

@api_router.post("/questions/generate")
async def generate_questions(request: AIQuestionRequest, current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if not api_key:
            raise HTTPException(status_code=500, detail="API key not configured")
        
        chat = LlmChat(
            api_key=api_key,
            session_id=str(uuid.uuid4()),
            system_message=f"You are an expert exam question generator. Generate {request.question_count} multiple choice questions about {request.subject} with {request.difficulty} difficulty. Each question should have 4 options. Return the response in JSON format as an array of objects with keys: question_text, options (array of 4 strings), correct_answer (one of the options)."
        )
        chat.with_model("openai", "gpt-4o")
        
        prompt = f"Generate {request.question_count} {request.difficulty} difficulty {request.question_type} questions about {request.subject}. Return ONLY a valid JSON array."
        response = await chat.send_message(UserMessage(text=prompt))
        
        import json
        try:
            questions_data = json.loads(response)
        except:
            start = response.find('[')
            end = response.rfind(']') + 1
            if start != -1 and end > start:
                questions_data = json.loads(response[start:end])
            else:
                raise ValueError("Could not parse response")
        
        questions = []
        for q_data in questions_data:
            question = Question(
                question_text=q_data["question_text"],
                options=q_data["options"],
                correct_answer=q_data["correct_answer"],
                difficulty=request.difficulty,
                subject=request.subject,
                marks=1
            )
            questions.append(question.model_dump())
        
        return {"questions": questions}
    except Exception as e:
        logging.error(f"Error generating questions: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate questions: {str(e)}")

@api_router.post("/results", response_model=ResultResponse)
async def submit_exam(submit_data: SubmitExam, current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Student access required")
    
    exam = await db.exams.find_one({"id": submit_data.exam_id}, {"_id": 0})
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found")
    
    score = 0
    total_marks = 0
    for question_id in exam["questions"]:
        question = await db.questions.find_one({"id": question_id}, {"_id": 0})
        if question:
            total_marks += question["marks"]
            if submit_data.answers.get(question_id) == question["correct_answer"]:
                score += question["marks"]
    
    percentage = (score / total_marks * 100) if total_marks > 0 else 0
    status_result = "pass" if score >= exam["passing_marks"] else "fail"
    
    result = Result(
        exam_id=submit_data.exam_id,
        student_id=current_user.id,
        answers=submit_data.answers,
        score=score,
        total_marks=total_marks,
        percentage=percentage,
        status=status_result
    )
    doc = result.model_dump()
    doc['submitted_at'] = doc['submitted_at'].isoformat()
    await db.results.insert_one(doc)
    return ResultResponse(**result.model_dump())

@api_router.get("/results/student", response_model=List[ResultResponse])
async def get_student_results(current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Student access required")
    
    results = await db.results.find({"student_id": current_user.id}, {"_id": 0}).to_list(100)
    for result in results:
        if isinstance(result.get('submitted_at'), str):
            result['submitted_at'] = datetime.fromisoformat(result['submitted_at'])
    return results

@api_router.get("/results/exam/{exam_id}", response_model=List[ResultResponse])
async def get_exam_results(exam_id: str, current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    results = await db.results.find({"exam_id": exam_id}, {"_id": 0}).to_list(100)
    for result in results:
        if isinstance(result.get('submitted_at'), str):
            result['submitted_at'] = datetime.fromisoformat(result['submitted_at'])
    return results

@api_router.get("/students")
async def get_students(current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    students = await db.users.find({"role": "student"}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return students

@api_router.get("/reports")
async def get_reports(current_user: UserResponse = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    results = await db.results.find({}, {"_id": 0}).to_list(1000)
    
    reports = []
    for result in results:
        student = await db.users.find_one({"id": result["student_id"]}, {"_id": 0})
        exam = await db.exams.find_one({"id": result["exam_id"]}, {"_id": 0})
        
        if student and exam:
            reports.append({
                "student_name": student["name"],
                "student_email": student["email"],
                "exam_title": exam["title"],
                "score": result["score"],
                "total_marks": result["total_marks"],
                "percentage": result["percentage"],
                "status": result["status"],
                "submitted_at": result["submitted_at"]
            })
    
    return reports

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_db():
    demo_admin = await db.users.find_one({"email": "admin@exam.com"}, {"_id": 0})
    if not demo_admin:
        admin = User(
            email="admin@exam.com",
            password_hash=pwd_context.hash("admin123"),
            name="Demo Admin",
            role="admin"
        )
        doc = admin.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.users.insert_one(doc)
    
    demo_student = await db.users.find_one({"email": "student@exam.com"}, {"_id": 0})
    if not demo_student:
        student = User(
            email="student@exam.com",
            password_hash=pwd_context.hash("student123"),
            name="Demo Student",
            role="student"
        )
        doc = student.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        await db.users.insert_one(doc)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()