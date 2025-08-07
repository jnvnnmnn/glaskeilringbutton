import requests
import sys
from datetime import datetime
import json

class RingButtonsAPITester:
    def __init__(self, base_url="https://15c44855-42d8-43c0-9060-66b632581ee6.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)}")
                except:
                    print(f"   Response: {response.text}")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text}")

            return success, response.json() if response.headers.get('content-type', '').startswith('application/json') else response.text

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout")
            return False, {}
        except requests.exceptions.ConnectionError:
            print(f"❌ Failed - Connection error")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_create_status_check(self):
        """Test creating a status check"""
        test_data = {
            "client_name": f"test_client_{datetime.now().strftime('%H%M%S')}"
        }
        success, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data=test_data
        )
        return response.get('id') if success else None

    def test_get_status_checks(self):
        """Test getting all status checks"""
        success, response = self.run_test(
            "Get Status Checks",
            "GET",
            "status",
            200
        )
        return success

    def test_frontend_accessibility(self):
        """Test if frontend is accessible"""
        print(f"\n🔍 Testing Frontend Accessibility...")
        print(f"   URL: {self.base_url}")
        
        try:
            response = requests.get(self.base_url, timeout=10)
            success = response.status_code == 200
            if success:
                print(f"✅ Frontend accessible - Status: {response.status_code}")
                # Check if it contains React app indicators
                if 'react' in response.text.lower() or 'root' in response.text:
                    print("   ✅ React app detected in HTML")
                else:
                    print("   ⚠️  React app indicators not found in HTML")
            else:
                print(f"❌ Frontend not accessible - Status: {response.status_code}")
            
            self.tests_run += 1
            if success:
                self.tests_passed += 1
            return success
            
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.tests_run += 1
            return False

def main():
    print("🚀 Starting Ring Buttons API Testing...")
    print("=" * 50)
    
    # Setup
    tester = RingButtonsAPITester()
    
    # Test frontend accessibility first
    frontend_accessible = tester.test_frontend_accessibility()
    
    # Test backend API endpoints
    root_success = tester.test_root_endpoint()
    
    # Test status check creation
    status_id = tester.test_create_status_check()
    
    # Test getting status checks
    get_status_success = tester.test_get_status_checks()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results:")
    print(f"   Tests passed: {tester.tests_passed}/{tester.tests_run}")
    print(f"   Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())