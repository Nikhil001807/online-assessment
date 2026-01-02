import requests
import sys
import json
from datetime import datetime, timedelta

class ExamPortalTester:
    def __init__(self, base_url="https://quizmaster-290.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_token = None
        self.student_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_question_id = None
        self.created_exam_id = None
        self.result_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    print(f"Response: {response.json()}")
                except:
                    print(f"Response: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@exam.com", "password": "admin123", "role": "admin"}
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            print(f"Admin token obtained: {self.admin_token[:20]}...")
            return True
        return False

    def test_student_login(self):
        """Test student login"""
        success, response = self.run_test(
            "Student Login",
            "POST",
            "auth/login",
            200,
            data={"email": "student@exam.com", "password": "student123", "role": "student"}
        )
        if success and 'token' in response:
            self.student_token = response['token']
            print(f"Student token obtained: {self.student_token[:20]}...")
            return True
        return False

    def test_admin_dashboard(self):
        """Test admin dashboard"""
        success, response = self.run_test(
            "Admin Dashboard",
            "GET",
            "admin/dashboard",
            200,
            token=self.admin_token
        )
        if success:
            print(f"Dashboard stats: {response}")
        return success

    def test_create_question(self):
        """Test creating a question"""
        question_data = {
            "question_text": "What is 2 + 2?",
            "options": ["3", "4", "5", "6"],
            "correct_answer": "4",
            "difficulty": "Easy",
            "subject": "Mathematics",
            "marks": 1
        }
        success, response = self.run_test(
            "Create Question",
            "POST",
            "questions",
            200,
            data=question_data,
            token=self.admin_token
        )
        if success and 'id' in response:
            self.created_question_id = response['id']
            print(f"Question created with ID: {self.created_question_id}")
        return success

    def test_get_questions(self):
        """Test getting questions"""
        success, response = self.run_test(
            "Get Questions",
            "GET",
            "questions",
            200,
            token=self.admin_token
        )
        if success:
            print(f"Found {len(response)} questions")
        return success

    def test_ai_question_generation(self):
        """Test AI question generation"""
        ai_request = {
            "subject": "Python Programming",
            "difficulty": "Medium",
            "question_count": 2,
            "question_type": "MCQ"
        }
        success, response = self.run_test(
            "AI Question Generation",
            "POST",
            "questions/generate",
            200,
            data=ai_request,
            token=self.admin_token
        )
        if success:
            questions = response.get('questions', [])
            print(f"Generated {len(questions)} AI questions")
        return success

    def test_create_exam(self):
        """Test creating an exam"""
        if not self.created_question_id:
            print("⚠️ Skipping exam creation - no question available")
            return False
            
        exam_date = (datetime.now() + timedelta(hours=1)).isoformat()
        exam_data = {
            "title": "Test Mathematics Exam",
            "subject": "Mathematics",
            "exam_date": exam_date,
            "duration": 30,
            "passing_marks": 1,
            "total_marks": 1,
            "instructions": "Answer all questions carefully.",
            "questions": [self.created_question_id]
        }
        success, response = self.run_test(
            "Create Exam",
            "POST",
            "exams",
            200,
            data=exam_data,
            token=self.admin_token
        )
        if success and 'id' in response:
            self.created_exam_id = response['id']
            print(f"Exam created with ID: {self.created_exam_id}")
        return success

    def test_publish_exam(self):
        """Test publishing an exam"""
        if not self.created_exam_id:
            print("⚠️ Skipping exam publishing - no exam available")
            return False
            
        success, response = self.run_test(
            "Publish Exam",
            "PUT",
            f"exams/{self.created_exam_id}/publish",
            200,
            token=self.admin_token
        )
        return success

    def test_get_exams_student(self):
        """Test getting exams as student"""
        success, response = self.run_test(
            "Get Exams (Student)",
            "GET",
            "exams",
            200,
            token=self.student_token
        )
        if success:
            print(f"Student can see {len(response)} published exams")
        return success

    def test_submit_exam(self):
        """Test submitting an exam"""
        if not self.created_exam_id or not self.created_question_id:
            print("⚠️ Skipping exam submission - no exam/question available")
            return False
            
        submit_data = {
            "exam_id": self.created_exam_id,
            "answers": {self.created_question_id: "4"}
        }
        success, response = self.run_test(
            "Submit Exam",
            "POST",
            "results",
            200,
            data=submit_data,
            token=self.student_token
        )
        if success and 'id' in response:
            self.result_id = response['id']
            print(f"Exam submitted, result ID: {self.result_id}")
            print(f"Score: {response.get('score', 0)}/{response.get('total_marks', 0)} ({response.get('percentage', 0):.1f}%)")
        return success

    def test_get_student_results(self):
        """Test getting student results"""
        success, response = self.run_test(
            "Get Student Results",
            "GET",
            "results/student",
            200,
            token=self.student_token
        )
        if success:
            print(f"Student has {len(response)} results")
        return success

    def test_get_reports(self):
        """Test getting reports"""
        success, response = self.run_test(
            "Get Reports",
            "GET",
            "reports",
            200,
            token=self.admin_token
        )
        if success:
            print(f"Found {len(response)} report entries")
        return success

def main():
    print("🚀 Starting Online Exam Portal API Testing...")
    tester = ExamPortalTester()

    # Test authentication
    if not tester.test_admin_login():
        print("❌ Admin login failed, stopping tests")
        return 1

    if not tester.test_student_login():
        print("❌ Student login failed, stopping tests")
        return 1

    # Test admin features
    tester.test_admin_dashboard()
    tester.test_create_question()
    tester.test_get_questions()
    tester.test_ai_question_generation()
    tester.test_create_exam()
    tester.test_publish_exam()

    # Test student features
    tester.test_get_exams_student()
    tester.test_submit_exam()
    tester.test_get_student_results()

    # Test reports
    tester.test_get_reports()

    # Print results
    print(f"\n📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"Success Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())